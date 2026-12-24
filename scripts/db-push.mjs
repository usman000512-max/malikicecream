// Applies supabase/migrations to DATABASE_URL, once each. Add --seed to load the starter data too.
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
try { process.loadEnvFile(".env.local"); } catch {}
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is empty. Add it to .env.local first."); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice: () => {} });
try {
  await sql.unsafe("create schema if not exists malik_private; create table if not exists malik_private.migrations (name text primary key, applied_at timestamptz default now())");
  const done = new Set((await sql.unsafe("select name from malik_private.migrations")).map((r) => r.name));
  // Data API access is limited by the row level security migration, so nothing here needs a grant.
  const files = fs.readdirSync("supabase/migrations").sort().map((f) => path.join("supabase/migrations", f));
  if (process.argv.includes("--seed")) files.push("supabase/seed/seed.sql");
  for (const file of files) {
    const name = path.basename(file);
    if (done.has(name)) { console.log(`skip   ${name}`); continue; }
    await sql.begin(async (t) => { await t.unsafe(fs.readFileSync(file, "utf8")); await t.unsafe("insert into malik_private.migrations (name) values ($1)", [name]); });
    console.log(`apply  ${name}`);
  }
} catch (e) { console.error(`Stopped: ${e.message}`); process.exitCode = 1; } finally { await sql.end(); }
