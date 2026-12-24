import "server-only";
import { headers } from "next/headers";
import { one } from "./db";

/** Returns true when the caller is over the limit for this window. */
export async function limited(action: string, max: number, seconds: number, subject?: string) {
  const h = await headers();
  // The first x-forwarded-for entry is typed by the visitor. The last is added by our own host.
  const ip = h.get("x-vercel-forwarded-for") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";
  const who = subject ? `${subject}` : ip.slice(0, 64);
  const row = await one<{ hits: number }>(
    `insert into rate_limits (key, hits, resets_at) values ($1, 1, now() + make_interval(secs => $2::int))
     on conflict (key) do update set
       hits = case when rate_limits.resets_at < now() then 1 else rate_limits.hits + 1 end,
       resets_at = case when rate_limits.resets_at < now() then excluded.resets_at else rate_limits.resets_at end
     returning hits`, [`${action}:${who}`, seconds]);
  return (row?.hits ?? 0) > max;
}
