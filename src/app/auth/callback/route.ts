import { NextResponse } from "next/server";
import { env, usesSupabase } from "@/lib/env";
import { supabaseServer } from "@/lib/supabase";
import { safeNext } from "@/lib/safe-next";
import { mergeGuestLists } from "@/services/cart";

/** Where Supabase confirmation and password emails land. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (usesSupabase && code) {
    const { data, error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    if (!error) {
      await mergeGuestLists(data.user.id);
      return NextResponse.redirect(env.siteUrl + safeNext(url.searchParams.get("next"), "/account"));
    }
  }
  return NextResponse.redirect(`${env.siteUrl}/login?expired=1`);
}
