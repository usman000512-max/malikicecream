import "server-only";
import fs from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { assertConfig, env } from "./env";

export type Row = Record<string, unknown>;
export type Query = <T = Row>(text: string, params?: unknown[]) => Promise<T[]>;
type Driver = { query: Query; tx: <T>(fn: (q: Query) => Promise<T>) => Promise<T> };

const globalForDb = globalThis as unknown as { __malikDb?: Promise<Driver> };

async function openPostgres(): Promise<Driver> {
  const { default: postgres } = await import("postgres");
  // prepare: false is required by Supabase's transaction pooler.
  const sql = postgres(env.databaseUrl!, { prepare: false, max: 5, idle_timeout: 20 });
  type Runner = Pick<typeof sql, "unsafe">;
  const run = (s: Runner): Query => async <T,>(text: string, params: unknown[] = []) =>
    (await s.unsafe(text, params as never[])) as unknown as T[];
  return { query: run(sql), tx: (fn) => sql.begin((t) => fn(run(t as unknown as Runner))) as never };
}

async function openLocal(): Promise<Driver> {
  const { PGlite } = await import("@electric-sql/pglite");
  const root = /* turbopackIgnore: true */ process.cwd();
  const dir = path.join(process.env.LOCAL_DATA_DIR || path.join(root, ".data"), "db");
  fs.mkdirSync(dir, { recursive: true });
  const db = await PGlite.create(dir);
  const fresh = !(await db.query<{ ok: boolean }>("select to_regclass('public.site_settings') is not null as ok")).rows[0].ok;
  const sqlDir = path.join(root, "supabase");
  const migrations = fs.readdirSync(path.join(sqlDir, "migrations")).filter((f) => !f.includes("storage")).sort();
  await db.exec("create schema if not exists malik_private; create table if not exists malik_private.migrations (name text primary key, applied_at timestamptz default now())");
  // Databases made before migrations were tracked already have the first two.
  if (!fresh) await db.query("insert into malik_private.migrations (name) select unnest($1::text[]) where not exists (select 1 from malik_private.migrations)", [migrations.slice(0, 2)]);
  const done = new Set((await db.query<{ name: string }>("select name from malik_private.migrations")).rows.map((r) => r.name));
  await db.transaction(async (t) => {
    if (fresh) await t.exec(fs.readFileSync(path.join(sqlDir, "local/bootstrap.sql"), "utf8"));
    for (const name of migrations.filter((m) => !done.has(m))) {
      await t.exec(fs.readFileSync(path.join(sqlDir, "migrations", name), "utf8"));
      await t.query("insert into malik_private.migrations (name) values ($1)", [name]);
    }
    if (fresh) await t.exec(fs.readFileSync(path.join(sqlDir, "seed/seed.sql"), "utf8"));
  });
  if (fresh) console.log("Local database created in .data/db");
  type Runner = Pick<typeof db, "query">;
  const run = (s: Runner): Query => async <T,>(text: string, params: unknown[] = []) =>
    (await s.query<T>(text, params as never[])).rows;
  return { query: run(db), tx: (fn) => db.transaction((t) => fn(run(t as unknown as Runner))) as never };
}

function driver() {
  if (!globalForDb.__malikDb) {
    assertConfig();
    globalForDb.__malikDb = env.databaseUrl ? openPostgres() : openLocal();
    globalForDb.__malikDb.catch(() => { globalForDb.__malikDb = undefined; });
  }
  return globalForDb.__malikDb;
}

export const isHosted = Boolean(env.databaseUrl);
export const query: Query = async (text, params) => {
  // Builds use several processes, and the local database allows one. Without a hosted
  // database, pages are therefore rendered on request instead of during the build.
  if (!isHosted && process.env.NEXT_PHASE === "phase-production-build") await connection();
  return (await driver()).query(text, params);
};
export const one = async <T = Row>(text: string, params?: unknown[]) => (await query<T>(text, params))[0] as T | undefined;
export const tx = async <T,>(fn: (q: Query) => Promise<T>) => (await driver()).tx(fn);
/** Pass JSON as text and cast with ::text::jsonb, which behaves the same on both drivers. */
export const json = (value: unknown) => JSON.stringify(value);
