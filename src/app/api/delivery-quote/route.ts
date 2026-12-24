import { refuse, reply } from "@/lib/api";
import { deliveryFee } from "@/lib/pricing";
import { getCart } from "@/services/cart";
import { zoneFor } from "@/services/orders";

export async function GET(request: Request) {
  const pincode = new URL(request.url).searchParams.get("pincode") ?? "";
  if (!/^[1-9]\d{5}$/.test(pincode)) return refuse("Enter a 6-digit PIN code");
  const zone = await zoneFor(pincode);
  if (!zone) return refuse("We do not deliver to that PIN code yet.", 404);
  const { total } = await getCart();
  if (total < zone.min_order) return refuse(`Delivery to that PIN code needs an order of ₹${zone.min_order / 100} or more.`, 409);
  return reply({ fee: deliveryFee(zone, total), freeOver: zone.free_over });
}
