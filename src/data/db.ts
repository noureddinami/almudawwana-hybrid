import { Capacitor } from '@capacitor/core';
import { SCHEMA } from './schema';

export type Value = string | number | null;
export interface Statement { sql: string; params?: Value[] }
export interface Db {
  all<T>(sql: string, params?: Value[]): Promise<T[]>;
  /** Applique toutes les instructions dans UNE transaction : tout ou rien. */
  batch(statements: Statement[]): Promise<void>;
}

async function openNative(): Promise<Db> {
  const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  // Copie seed.db au premier lancement seulement (overwrite = false)
  await sqlite.copyFromAssets(false);
  const consistent = (await sqlite.checkConnectionsConsistency()).result;
  const exists = (await sqlite.isConnection('modawana', false)).result;
  const conn = consistent && exists
    ? await sqlite.retrieveConnection('modawana', false)
    : await sqlite.createConnection('modawana', false, 'no-encryption', 1, false);
  await conn.open();
  await conn.execute(SCHEMA);
  return {
    async all<T>(sql: string, params: Value[] = []) {
      return ((await conn.query(sql, params)).values ?? []) as T[];
    },
    async batch(statements) {
      if (!statements.length) return;
      await conn.executeSet(statements.map((s) => ({ statement: s.sql, values: s.params ?? [] })), true);
    },
  };
}

/** Navigateur (développement et captures) : SQLite en mémoire, rechargé depuis seed.db. */
async function openWeb(): Promise<Db> {
  const [{ default: initSqlJs }, { default: wasm }] = await Promise.all([
    import('sql.js'),
    import('sql.js/dist/sql-wasm.wasm?url'),
  ]);
  const SQL = await initSqlJs({ locateFile: () => wasm });
  const bytes = await (await fetch('./assets/databases/modawanaSQLite.db')).arrayBuffer();
  const db = new SQL.Database(new Uint8Array(bytes));
  db.run(SCHEMA);
  return {
    async all<T>(sql: string, params: Value[] = []) {
      const stmt = db.prepare(sql);
      const rows: T[] = [];
      try {
        stmt.bind(params);
        while (stmt.step()) rows.push(stmt.getAsObject() as T);
      } finally {
        stmt.free();
      }
      return rows;
    },
    async batch(statements) {
      db.run('BEGIN');
      try {
        for (const s of statements) db.run(s.sql, s.params ?? []);
        db.run('COMMIT');
      } catch (e) {
        db.run('ROLLBACK');
        throw e;
      }
    },
  };
}

let instance: Promise<Db> | null = null;
export function getDb(): Promise<Db> {
  instance ??= (Capacitor.isNativePlatform() ? openNative() : openWeb()).catch((e) => {
    instance = null;
    throw e;
  });
  return instance;
}
