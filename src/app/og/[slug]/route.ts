import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { env } from "@/lib/env";
import { getProduct } from "@/services/catalogue";
import { uploadDir } from "@/lib/uploads";

export const revalidate = 86400;
export const generateStaticParams = () => [];

/** Only ever opens our own files and our own Supabase bucket. */
async function load(url: string): Promise<Buffer | null> {
  try {
    if (/^\/(products|images)\/[\w-]+\.(webp|png|jpg)$/.test(url)) return await fs.readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "public", url));
    if (/^\/media\/[0-9a-f-]{36}\.webp$/.test(url)) return await fs.readFile(path.join(uploadDir(), path.basename(url)));
    if (env.supabaseUrl && url.startsWith(`${env.supabaseUrl}/storage/v1/object/public/media/`)) return Buffer.from(await (await fetch(url)).arrayBuffer());
  } catch {}
  return null;
}
/** The picture WhatsApp, Facebook and Google show for a product: the cup on its flavour colour, with the logo. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  const photo = p && p.images[0] && (await load(p.images[0].url));
  if (!p || !photo) return new Response("Not found", { status: 404 });
  const W = 1200, H = 630;
  const cup = await sharp(photo).resize({ width: 640, height: 570, fit: "inside" }).png().toBuffer({ resolveWithObject: true });
  const logo = await sharp(path.join(/* turbopackIgnore: true */ process.cwd(), "public/logos/malik-badge.webp")).resize({ width: 380 }).png().toBuffer();
  const pool = Buffer.from(`<svg width="${W}" height="${H}"><ellipse cx="830" cy="640" rx="560" ry="250" fill="#fff" fill-opacity=".28"/></svg>`);
  const jpg = await sharp({ create: { width: W, height: H, channels: 3, background: p.flavour?.colour ?? "#F45B9A" } })
    .composite([{ input: pool }, { input: logo, left: 80, top: 156 }, { input: cup.data, left: Math.round(830 - cup.info.width / 2), top: Math.round((H - cup.info.height) / 2) }]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
}
