/*
obsidian-mcp-stdio.mjs - stdio-brug naar de MCP-server van de Obsidian Local REST API.

Waarom deze brug bestaat:
  Claude Desktop kan alleen stdio-servers starten (config-schema eist "command"),
  terwijl Obsidian native Streamable HTTP spreekt op http://127.0.0.1:27123/mcp/.
  De gebruikelijke tussenlaag `npx mcp-remote` doet zijn EIGEN initialize bij het
  opstarten. Stuurt de client daarna zijn eigen initialize door, dan antwoordt
  Obsidian met {"error":{"code":-32600,"message":"Invalid Request: Server already
  initialized"},"id":null}. Dat id is null, dus de client kan het antwoord nooit aan
  zijn openstaande request koppelen en wacht tot de pool-timeout van 60 s toeslaat:
  "Couldn't start this server for Cowork and Code sessions".

Wat deze brug anders doet:
  - geen eigen initialize: de initialize van de client maakt de sessie aan;
  - elk verzoek krijgt gegarandeerd een antwoord met hetzelfde id, ook bij HTTP-fouten
    of wanneer Obsidian dicht is - een hangende handshake is dus onmogelijk;
  - geen npx, geen OAuth-discovery, geen callback-poort: start in milliseconden.

Gebruik (env):
  OBSIDIAN_MCP_URL   standaard http://127.0.0.1:27123/mcp/
  OBSIDIAN_API_KEY   API-sleutel van de Local REST API ("Bearer " mag, hoeft niet)

Zelftest:
  node tools\obsidian-mcp-stdio.mjs --selftest
*/

import { createInterface } from "node:readline";

const ENDPOINT = process.env.OBSIDIAN_MCP_URL || "http://127.0.0.1:27123/mcp/";
const API_KEY = (process.env.OBSIDIAN_API_KEY || "").trim();

let sessionId = null;
let streamOpen = false;
let pending = 0; // in de wachtrij + onderweg; stuurt het afsluitmoment aan
let stdinClosed = false;
const streamAbort = new AbortController();

// Harde process.exit() met een open socket geeft op Windows een libuv-assert;
// eerst de notificatiestroom afbreken, dan pas afsluiten.
function shutdown() {
  streamAbort.abort();
  setTimeout(() => process.exit(0), 50).unref();
}

const write = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");
const note = (...parts) => process.stderr.write("[obsidian-bridge] " + parts.join(" ") + "\n");

function buildHeaders(accept = "application/json, text/event-stream") {
  const headers = { "Content-Type": "application/json", Accept: accept };
  if (API_KEY) headers.Authorization = API_KEY.startsWith("Bearer ") ? API_KEY : `Bearer ${API_KEY}`;
  if (sessionId) headers["mcp-session-id"] = sessionId;
  return headers;
}

// Zet het antwoord (SSE of gewone JSON) door naar stdout, event per event.
async function pump(res) {
  if (!res.body) return;
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("text/event-stream")) {
    const text = (await res.text()).trim();
    if (!text) return;
    try {
      write(JSON.parse(text));
    } catch {
      note("geen JSON in antwoord:", text.slice(0, 200));
    }
    return;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let cut;
    while ((cut = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, cut).replace(/\r$/, "");
      buffer = buffer.slice(cut + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      try {
        write(JSON.parse(payload));
      } catch {
        note("onleesbaar SSE-bericht:", payload.slice(0, 200));
      }
    }
  }
}

// Server-geïnitieerde berichten (notifications) lopen over de GET-stream.
async function openNotificationStream() {
  if (streamOpen || !sessionId) return;
  streamOpen = true;
  try {
    const res = await fetch(ENDPOINT, {
      method: "GET",
      headers: buildHeaders("text/event-stream"),
      signal: streamAbort.signal,
    });
    if (!res.ok) {
      streamOpen = false;
      return;
    }
    await pump(res);
  } catch (err) {
    if (!streamAbort.signal.aborted) note("notificatiestroom gesloten:", err.message);
  }
  streamOpen = false;
}

function fail(message, request, code = -32603) {
  if (request && request.id !== undefined && request.id !== null) {
    write({ jsonrpc: "2.0", id: request.id, error: { code, message } });
  } else {
    note(message);
  }
}

async function forward(request, raw) {
  try {
    const res = await fetch(ENDPOINT, { method: "POST", headers: buildHeaders(), body: raw });
    const returnedSession = res.headers.get("mcp-session-id");
    if (returnedSession && !sessionId) {
      sessionId = returnedSession;
      openNotificationStream();
    }
    if (res.status === 202) return; // notificatie geaccepteerd, geen body
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        /* geen JSON-RPC-body */
      }
      // Een foutbody met id:null kan de client niet koppelen; hang liever niet.
      if (parsed && parsed.id !== undefined && parsed.id !== null) write(parsed);
      else fail(`HTTP ${res.status} van ${ENDPOINT}: ${text.slice(0, 300)}`, request);
      return;
    }
    await pump(res);
  } catch (err) {
    fail(
      `Obsidian niet bereikbaar op ${ENDPOINT} (${err.message}). Staat Obsidian open met de Local REST API-plugin aan?`,
      request,
    );
  } finally {
    pending--;
    if (stdinClosed && pending === 0) shutdown();
  }
}

// Zolang er geen sessie is, strikt op volgorde: de initialize maakt de sessie aan.
let gate = Promise.resolve();

function handleLine(line) {
  const raw = line.trim();
  if (!raw) return;
  let request = null;
  try {
    request = JSON.parse(raw);
  } catch {
    note("onleesbaar bericht van client:", raw.slice(0, 200));
    return;
  }
  pending++;
  if (sessionId) forward(request, raw);
  else gate = gate.then(() => forward(request, raw));
}

async function selftest() {
  const messages = [
    '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"selftest","version":"1"}}}',
    '{"jsonrpc":"2.0","method":"notifications/initialized"}',
    '{"jsonrpc":"2.0","id":1,"method":"tools/list"}',
  ];
  for (const message of messages) {
    handleLine(message);
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  shutdown();
}

if (process.argv.includes("--selftest")) {
  selftest();
} else {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", handleLine);
  rl.on("close", () => {
    stdinClosed = true;
    if (pending === 0) shutdown();
  });
}
