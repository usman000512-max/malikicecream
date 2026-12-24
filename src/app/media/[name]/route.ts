import fs from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/uploads";

const TYPES: Record<string, string> = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" };
/** Serves images uploaded while running on the local database. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const ext = /^[0-9a-f-]{36}\.(webp|png|jpg)$/.exec(name)?.[1];
  if (!ext) return new Response("Not found", { status: 404 });
  try {
    const file = await fs.readFile(path.join(uploadDir(), name));
    return new Response(new Uint8Array(file), { headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
