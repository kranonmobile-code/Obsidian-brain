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
