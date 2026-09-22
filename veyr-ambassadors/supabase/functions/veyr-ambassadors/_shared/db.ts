// Minimal PostgREST client over fetch. No supabase-js dependency, so the same
// code runs in Deno (edge functions) and in Node (tests, with MemoryStore).

export type Row = Record<string, unknown>;

export class StoreError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code = '') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface Store {
  /** `query` is a PostgREST query string, e.g. `email=eq.a%40b.be&select=id,status&limit=1`. */
  select(table: string, query: string): Promise<Row[]>;
  insert(table: string, row: Row): Promise<Row>;
  update(table: string, query: string, patch: Row): Promise<Row[]>;
  upsert(table: string, rows: Row[], onConflict: string): Promise<Row[]>;
  rpc(fn: string, args?: Row): Promise<unknown>;
}

export const enc = encodeURIComponent;

export class RestStore implements Store {
  private base: string;
  private key: string;
  private fetchImpl: typeof fetch;

  constructor(url: string, serviceRoleKey: string, fetchImpl: typeof fetch = fetch) {
    this.base = url.replace(/\/+$/, '') + '/rest/v1/';
    this.key = serviceRoleKey;
    this.fetchImpl = fetchImpl;
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      apikey: this.key,
      Authorization: `Bearer ${this.key}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...extra,
    };
  }

  private async run(method: string, path: string, body?: unknown, extra: Record<string, string> = {}): Promise<unknown> {
    const res = await this.fetchImpl(this.base + path, {
      method,
      headers: this.headers(extra),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      let code = '';
      try {
        code = String((JSON.parse(text) as { code?: string }).code ?? '');
      } catch { /* not json */ }
      throw new StoreError(`postgrest ${method} ${path} → ${res.status}: ${text.slice(0, 300)}`, res.status, code);
    }
    if (!text) return null;
    return JSON.parse(text);
  }

  async select(table: string, query: string): Promise<Row[]> {
    return (await this.run('GET', `${table}?${query}`)) as Row[];
  }

  async insert(table: string, row: Row): Promise<Row> {
    const rows = (await this.run('POST', table, row, { Prefer: 'return=representation' })) as Row[];
    return rows[0];
  }

  async update(table: string, query: string, patch: Row): Promise<Row[]> {
    return (await this.run('PATCH', `${table}?${query}`, patch, { Prefer: 'return=representation' })) as Row[];
  }

  async upsert(table: string, rows: Row[], onConflict: string): Promise<Row[]> {
    return (await this.run('POST', `${table}?on_conflict=${onConflict}`, rows, {
      Prefer: 'return=representation,resolution=merge-duplicates',
    })) as Row[];
  }

  async rpc(fn: string, args: Row = {}): Promise<unknown> {
    return this.run('POST', `rpc/${fn}`, args);
  }
}

// ---------------------------------------------------------------------------
// In-memory store for tests. Understands the small PostgREST subset we use.

type Filter = { col: string; op: string; val: string };

const UNIQUE: Record<string, string[]> = {
  amb_ambassadors: ['email', 'code'],
  amb_commissions: ['order_id'],
  amb_webhook_events: ['webhook_id'],
  amb_variant_costs: ['variant_id'],
  amb_config: ['key'],
};

function parseQuery(query: string): { filters: Filter[]; order?: { col: string; desc: boolean }; limit?: number } {
  const filters: Filter[] = [];
  let order: { col: string; desc: boolean } | undefined;
  let limit: number | undefined;
  for (const part of query.split('&')) {
    if (!part) continue;
    const i = part.indexOf('=');
    const k = decodeURIComponent(part.slice(0, i));
    const v = decodeURIComponent(part.slice(i + 1));
    if (k === 'select' || k === 'on_conflict') continue;
    if (k === 'order') {
      const [col, dir] = v.split('.');
      order = { col, desc: dir === 'desc' };
      continue;
    }
    if (k === 'limit') {
      limit = Number(v);
      continue;
    }
    const dot = v.indexOf('.');
    filters.push({ col: k, op: v.slice(0, dot), val: v.slice(dot + 1) });
  }
  return { filters, order, limit };
}

function matches(row: Row, f: Filter): boolean {
  const cell = row[f.col];
  const s = cell == null ? null : String(cell);
  switch (f.op) {
    case 'eq': return s !== null && s.toLowerCase() === f.val.toLowerCase();
    case 'neq': return s === null || s.toLowerCase() !== f.val.toLowerCase();
    case 'in': return s !== null && f.val.replace(/^\(|\)$/g, '').split(',').map((x) => x.replace(/^"|"$/g, '').toLowerCase()).includes(s.toLowerCase());
    case 'is': return f.val === 'null' ? cell == null : String(cell) === f.val;
    case 'gte': return s !== null && cmp(cell, f.val) >= 0;
    case 'gt': return s !== null && cmp(cell, f.val) > 0;
    case 'lte': return s !== null && cmp(cell, f.val) <= 0;
    case 'lt': return s !== null && cmp(cell, f.val) < 0;
    default: throw new Error(`MemoryStore: operator ${f.op} not supported`);
  }
}

function cmp(a: unknown, b: string): number {
  if (typeof a === 'number') return a - Number(b);
  const sa = String(a);
  return sa < b ? -1 : sa > b ? 1 : 0;
}

export class MemoryStore implements Store {
  tables: Record<string, Row[]> = {};
  rpcs: Record<string, (args: Row, store: MemoryStore) => unknown> = {};
  /** Clock for created_at/updated_at, so tests can pin time. */
  now: () => Date = () => new Date();
  private seq = 0;

  constructor(seed: Record<string, Row[]> = {}) {
    for (const [t, rows] of Object.entries(seed)) this.tables[t] = rows.map((r) => ({ ...r }));
  }

  private rows(table: string): Row[] {
    return (this.tables[table] ??= []);
  }

  private checkUnique(table: string, row: Row, ignore?: Row): void {
    for (const col of UNIQUE[table] ?? []) {
      if (row[col] == null) continue;
      const clash = this.rows(table).find((r) => r !== ignore && r[col] != null && String(r[col]).toLowerCase() === String(row[col]).toLowerCase());
      if (clash) throw new StoreError(`duplicate key value violates unique constraint (${table}.${col})`, 409, '23505');
    }
  }

  async select(table: string, query: string): Promise<Row[]> {
    const { filters, order, limit } = parseQuery(query);
    let out = this.rows(table).filter((r) => filters.every((f) => matches(r, f)));
    if (order) {
      out = [...out].sort((a, b) => {
        const c = cmp(a[order.col], String(b[order.col]));
        return order.desc ? -c : c;
      });
    }
    if (limit !== undefined) out = out.slice(0, limit);
    return out.map((r) => ({ ...r }));
  }

  async insert(table: string, row: Row): Promise<Row> {
    const full: Row = { ...row };
    if (full.id === undefined && table !== 'amb_config' && table !== 'amb_variant_costs' && table !== 'amb_webhook_events') {
      full.id = table === 'amb_signup_attempts' ? ++this.seq : `id-${table}-${++this.seq}`;
    }
    if (full.created_at === undefined) full.created_at = this.now().toISOString();
    this.checkUnique(table, full);
    this.rows(table).push(full);
    return { ...full };
  }

  async update(table: string, query: string, patch: Row): Promise<Row[]> {
    const { filters } = parseQuery(query);
    const hits = this.rows(table).filter((r) => filters.every((f) => matches(r, f)));
    for (const r of hits) {
      const next = { ...r, ...patch, updated_at: this.now().toISOString() };
      this.checkUnique(table, next, r);
      Object.assign(r, next);
    }
    return hits.map((r) => ({ ...r }));
  }

  async upsert(table: string, rows: Row[], onConflict: string): Promise<Row[]> {
    const out: Row[] = [];
    for (const row of rows) {
      const existing = this.rows(table).find((r) => String(r[onConflict]) === String(row[onConflict]));
      if (existing) {
        Object.assign(existing, row);
        out.push({ ...existing });
      } else {
        out.push(await this.insert(table, row));
      }
    }
    return out;
  }

  async rpc(fn: string, args: Row = {}): Promise<unknown> {
    const impl = this.rpcs[fn];
    if (!impl) throw new Error(`MemoryStore: rpc ${fn} not registered`);
    return impl(args, this);
  }
}

/** Registers the RPCs the handlers call, backed by the in-memory tables. Tests only. */
export function memoryRpcs(store: MemoryStore, now: () => Date = () => new Date()): void {
  store.now = now;
  store.rpcs.amb_get_secrets = (_args, s) => (s.tables.__secrets ?? []).map((r) => ({ name: r.name, value: r.value }));
  store.rpcs.amb_set_secret = (args, s) => {
    const rows = (s.tables.__secrets ??= []);
    const hit = rows.find((r) => r.name === args.p_name);
    if (hit) hit.value = args.p_value;
    else rows.push({ name: args.p_name, value: args.p_value });
    return null;
  };
  store.rpcs.amb_release = (_args, s) => {
    const t = now().getTime();
    let n = 0;
    for (const c of s.tables.amb_commissions ?? []) {
      if (c.status === 'in_wacht' && c.vrijgave_op && new Date(String(c.vrijgave_op)).getTime() <= t && Number(c.bedrag) > 0) {
        c.status = 'uitbetaalbaar';
        n++;
      }
    }
    return n;
  };
}
