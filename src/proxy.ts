import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { policy } from "./lib/csp";

/**
 * Runs only on private pages: gives each visit its own script nonce and keeps Supabase sign-ins
 * fresh. It does not decide who may see what. Every page and action checks that for itself.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const csp = policy({ nonce: Buffer.from(crypto.randomUUID()).toString("base64"), supabaseUrl: url, https: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"), dev: process.env.NODE_ENV === "development" });
  const next = () => { const headers = new Headers(request.headers); headers.set("Content-Security-Policy", csp); return NextResponse.next({ request: { headers } }); };
  let response = next();
  if (url && key && request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    const supabase = createServerClient(url, key, { cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => { all.forEach(({ name, value }) => request.cookies.set(name, value)); response = next(); all.forEach(({ name, value, options }) => response.cookies.set(name, value, options)); },
    } });
    await supabase.auth.getClaims();
  }
  response.headers.set("Content-Security-Policy", csp);
  return response;
}
export const config = { matcher: ["/admin/:path*", "/account/:path*", "/checkout", "/cart", "/wishlist", "/order-success", "/login", "/register", "/forgot-password", "/reset-password"] };
