import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl!, env.supabaseKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        // Server components cannot set cookies. proxy.ts refreshes them instead.
        try { all.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
  });
}
/** Bypasses row level security. Server only, used for storage uploads. */
export const supabaseAdmin = () =>
  createClient(env.supabaseUrl!, env.supabaseSecret!, { auth: { persistSession: false, autoRefreshToken: false } });
