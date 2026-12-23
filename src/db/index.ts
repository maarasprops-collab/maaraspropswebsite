import path from "node:path";
import fs from "node:fs";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

interface DbClient {
  query: <T = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ) => Promise<QueryResult<T>>;
  exec: (sql: string) => Promise<void>;
}

const globalForDb = globalThis as unknown as {
  __maarasDb?: DbClient;
  __maarasInitPromise?: Promise<void>;
};

async function createDbClient(): Promise<DbClient> {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    const pool = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
    });

    return {
      query: async <T = Record<string, unknown>>(
        text: string,
        params: unknown[] = []
      ): Promise<QueryResult<T>> => {
        const res = await pool.query(text, params);
        return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
      },
      exec: async (sql: string) => {
        await pool.query(sql);
      },
    };
  }

  const dataDir = path.join(process.cwd(), ".data", "pgdata");
  fs.mkdirSync(dataDir, { recursive: true });
  const pglite = new PGlite(dataDir);
  await pglite.waitReady;

  return {
    query: async <T = Record<string, unknown>>(
      text: string,
      params: unknown[] = []
    ): Promise<QueryResult<T>> => {
      const res = await pglite.query<T>(text, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
    exec: async (sql: string) => {
      await pglite.exec(sql);
    },
  };
}

export async function getDb(): Promise<DbClient> {
  if (!globalForDb.__maarasDb) {
    globalForDb.__maarasDb = await createDbClient();
  }
  return globalForDb.__maarasDb;
}

export async function ensureDbReady(): Promise<DbClient> {
  const db = await getDb();
  if (!globalForDb.__maarasInitPromise) {
    globalForDb.__maarasInitPromise = (async () => {
      const { initializeSchemaAndSeed } = await import("./bootstrap");
      await initializeSchemaAndSeed(db);
    })().catch((err) => {
      globalForDb.__maarasInitPromise = undefined;
      throw err;
    });
  }
  await globalForDb.__maarasInitPromise;
  return db;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const db = await ensureDbReady();
  return db.query<T>(text, params);
}
