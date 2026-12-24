import { seo } from "@/lib/seo";
import { listProducts } from "@/services/catalogue";
import { getCart } from "@/services/cart";
import { CartPage } from "@/components/cart/cart-page";
import { ProductCard } from "@/components/products/product-card";

export const metadata = seo("Your cart", "Review your ice cream before checkout.", "/cart", undefined, true);
export default async function Cart({ searchParams }: { searchParams: Promise<{ reordered?: string }> }) {
  const [cart, more, { reordered }] = await Promise.all([getCart(), listProducts({ limit: 12 }), searchParams]);
  const extra = more.filter((p) => p.in_stock && !cart.items.some((i) => i.productId === p.id)).slice(0, 4);
  const [a, b] = /^\d+of\d+$/.test(reordered ?? "") ? reordered!.split("of").map(Number) : [0, 0];
  return (
    <div className="wrap pb-16 pt-16 lg:pt-20">
      <h1 className="h-xl">Your cart</h1>
      {b > 0 && a < b && <p role="status" className="mt-4 rounded-field bg-lilac px-4 py-3 font-semibold text-grape">{a} of {b} items from that order were added. The rest are sold out or no longer on sale.</p>}
      <CartPage />
      <section aria-labelledby="more" className="mt-20"><h2 id="more" className="h-lg mb-7">One more for the freezer?</h2><div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{extra.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>
    </div>
  );
}
