// A tiny D1Database stand-in backed by node:sqlite, so tests run the real SQL.
import { createRequire } from 'node:module';
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
type DatabaseSync = any;
import { readFileSync } from 'node:fs';

class Stmt {
  constructor(private db: DatabaseSync, private sql: string, private args: unknown[] = []) {}
  bind(...args: unknown[]) {
    return new Stmt(this.db, this.sql, args);
  }
  async first<T>(col?: string): Promise<T | null> {
    const row = this.db.prepare(this.sql).get(...(this.args as any[])) as any;
    if (!row) return null;
    const plain = { ...row };
    return (col ? plain[col] : plain) as T;
  }
  async run() {
    const r = this.db.prepare(this.sql).run(...(this.args as any[]));
    return { success: true, meta: { changes: Number(r.changes) } };
  }
  async all<T>() {
    const rows = this.db.prepare(this.sql).all(...(this.args as any[])) as any[];
    return { success: true, results: rows.map((r) => ({ ...r })) as T[] };
  }
}

export function makeD1(): D1Database {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'));
  return { prepare: (sql: string) => new Stmt(db, sql) } as unknown as D1Database;
}
