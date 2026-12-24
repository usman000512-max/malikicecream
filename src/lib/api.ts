import "server-only";
import { NextResponse } from "next/server";
import { env } from "./env";

export const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export const refuse = (message: string, status = 400, field?: string) => reply({ message, field }, status);
/** Blocks other websites from posting on a visitor's behalf. */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { const host = new URL(origin).host; return host === request.headers.get("host") || host === new URL(env.siteUrl).host; } catch { return false; }
}
/** Reads a small JSON object. Anything large or malformed becomes an empty one, which validation refuses. */
export const readJson = async (request: Request): Promise<Record<string, unknown>> => {
  if (Number(request.headers.get("content-length") ?? 0) > 50_000) return {};
  try { const body = await request.json(); return body && typeof body === "object" && !Array.isArray(body) ? body : {}; } catch { return {}; }
};
