"use client";
import Link from "next/link";
import type { Product } from "@/services/catalogue";
import { useShop } from "@/components/cart/shop-provider";
import { Empty } from "@/components/ui/bits";
import { ProductCard } from "./product-card";
export function WishlistGrid({ products }: { products: Product[] }) {
  const { wishlist } = useShop(); const shown = products.filter((p) => wishlist.includes(p.id));
  return shown.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <Empty title="Nothing saved yet" text="Tap the heart on an ice cream and it will be here when you come back."><Link href="/shop" className="btn btn-pink">Browse ice creams</Link></Empty>;
}
