import { seo } from "@/lib/seo";
import { listProducts } from "@/services/catalogue";
import { getWishlist } from "@/services/cart";
import { WishlistGrid } from "@/components/products/wishlist-grid";
export const metadata = seo("Wishlist", "Ice creams you saved.", "/wishlist", undefined, true);
export default async function Wishlist() {
  const ids = await getWishlist();
  const products = ids.length ? await listProducts({ ids }) : [];
  return <div className="wrap pb-16 pt-16 lg:pt-20"><h1 className="h-xl mb-9">Saved for later</h1><WishlistGrid products={ids.map((id) => products.find((p) => p.id === id)).filter((p) => p !== undefined)} /></div>;
}
