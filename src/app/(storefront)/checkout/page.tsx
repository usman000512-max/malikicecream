import Link from "next/link";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { razorpayReady } from "@/lib/env";
import { seo } from "@/lib/seo";
import { getCart } from "@/services/cart";
import { listStores } from "@/services/catalogue";
import { availableSlots } from "@/services/orders";
import { getSettings } from "@/services/settings";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Empty } from "@/components/ui/bits";

export const metadata = seo("Checkout", "Finish your Malik Ice Cream order.", "/checkout", undefined, true);
export type Address = { id: string; label: string; name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string; is_default: boolean };
export default async function Checkout() {
  const [cart, user, settings, stores, slots] = await Promise.all([getCart(), getUser(), getSettings(), listStores(true), availableSlots()]);
  if (!cart.items.length) return <div className="wrap pt-10"><Empty page title="Your cart is empty" text="Add something cold before you check out."><Link href="/shop" className="btn btn-pink">Browse ice creams</Link></Empty></div>;
  const addresses = user ? await query<Address>("select * from addresses where user_id = $1 order by is_default desc, created_at desc", [user.id]) : [];
  return (
    <div className="wrap pb-16 pt-16 lg:pt-20">
      <h1 className="h-xl">Checkout</h1>
      {!user && <p className="mt-3 text-lg">Ordering as a guest. <Link href="/login?next=/checkout" className="link">Sign in</Link> to use saved addresses.</p>}
      <CheckoutForm user={user && { name: user.full_name, email: user.email, phone: user.phone ?? "" }} addresses={addresses} slots={slots}
        stores={stores.map((s) => ({ id: s.id, name: s.name, address: [s.address, s.city].filter(Boolean).join(", ") }))}
        options={{ delivery: settings.delivery.delivery_enabled, pickup: settings.delivery.pickup_enabled && stores.length > 0, cod: settings.payments.cod_enabled, online: settings.payments.online_enabled && razorpayReady, onlineOffReason: settings.payments.online_enabled && !razorpayReady, tax: settings.tax }} />
    </div>
  );
}
