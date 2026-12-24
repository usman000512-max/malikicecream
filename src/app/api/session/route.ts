import { reply } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getCart, getWishlist } from "@/services/cart";

/** Everything personal about a page, in one uncached request. */
export async function GET() {
  const [user, { id: _id, ...cart }, wishlist] = await Promise.all([getUser(), getCart(), getWishlist()]);
  return reply({ cart, wishlist, person: { signedIn: Boolean(user), isAdmin: Boolean(user?.role) } });
}
