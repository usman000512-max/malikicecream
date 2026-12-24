import { z } from "zod";
import { readJson, refuse, reply, sameOrigin } from "@/lib/api";
import { limited } from "@/lib/rate-limit";
import { getWishlist, toggleWishlist } from "@/services/cart";

export const GET = async () => reply(await getWishlist());
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse("Request blocked.", 403);
  if (await limited("wishlist", 120, 300)) return refuse("Too many changes at once. Wait a moment.", 429);
  const id = z.uuid().safeParse((await readJson(request)).productId);
  if (!id.success) return refuse("That product was not found.");
  const saved = await toggleWishlist(id.data);
  return reply({ saved, ids: await getWishlist() });
}
