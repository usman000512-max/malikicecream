import { z } from "zod";
import { readJson, refuse, reply, sameOrigin } from "@/lib/api";
import { limited } from "@/lib/rate-limit";
import { getCart, setCartItem, setCoupon } from "@/services/cart";

const view = async () => { const { id: _id, ...cart } = await getCart(); return cart; };
export const GET = async () => reply(await view());

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["add", "set"]), variantId: z.uuid(), quantity: z.number().int().min(0).max(100) }),
  z.object({ action: z.literal("coupon"), code: z.string().trim().max(40).nullable() }),
]);
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse("Request blocked.", 403);
  if (await limited("cart", 240, 300)) return refuse("Too many changes at once. Wait a moment.", 429);
  const parsed = Body.safeParse(await readJson(request));
  if (!parsed.success) return refuse("That change was not understood.");
  const b = parsed.data;
  if (b.action === "coupon") {
    if (b.code && await limited("coupon", 15, 300)) return refuse("Too many tries. Wait a few minutes.", 429);
    const r = await setCoupon(b.code ? b.code.toUpperCase() : null);
    return r.ok ? reply({ ...(await view()), message: r.message }) : refuse(r.message);
  }
  const r = await setCartItem(b.variantId, b.quantity, b.action);
  return r.ok ? reply(await view()) : refuse(r.message, 409);
}
