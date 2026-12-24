import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { env, usesSupabase } from "./env";
import { supabaseAdmin } from "./supabase";

export const uploadDir = () => path.join(process.env.LOCAL_DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), ".data"), "uploads");
/** Trust the file's own bytes, not the name or type the browser sent. */
function sniff(b: Buffer) {
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return true;
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true;
  return false;
}
/**
 * Every upload is decoded and written again as WebP. That shrinks it, removes hidden data such as
 * GPS positions, and means only real images get through.
 */
export async function saveImage(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error("Images need to be 5 MB or smaller.");
  const original = Buffer.from(await file.arrayBuffer());
  if (!sniff(original)) throw new Error("Use a WebP, PNG or JPG image.");
  let bytes: Buffer;
  try {
    bytes = await sharp(original, { limitInputPixels: 50_000_000 }).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
  } catch { throw new Error("That image could not be read. Save it again as WebP, PNG or JPG."); }
  const name = `${randomUUID()}.webp`;
  if (usesSupabase) {
    const bucket = supabaseAdmin().storage.from("media");
    const { error } = await bucket.upload(name, bytes, { contentType: "image/webp", cacheControl: "31536000" });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return bucket.getPublicUrl(name).data.publicUrl;
  }
  await fs.mkdir(uploadDir(), { recursive: true });
  await fs.writeFile(path.join(uploadDir(), name), bytes);
  return `/media/${name}`;
}
