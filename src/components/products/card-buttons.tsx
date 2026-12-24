"use client";
import { Eye, Heart, Plus } from "lucide-react";
import { useShop } from "@/components/cart/shop-provider";

export function WishButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { wishlist, toggleWish } = useShop();
  const saved = wishlist.includes(id);
  return <button type="button" className={`icon-btn text-pink-ink ${className}`} aria-pressed={saved} aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`} onClick={() => toggleWish(id, name)}><Heart size={19} aria-hidden className={saved ? "fill-current" : ""} /></button>;
}
export function CardButtons({ slug, name, only, inStock }: { slug: string; name: string; only: string | null; inStock: boolean }) {
  const { setQuick, add, busy } = useShop();
  return (
    <div className="flex gap-1.5">
      <button type="button" className="icon-btn hidden bg-lilac text-grape sm:grid" onClick={() => setQuick(slug)} aria-label={`Quick view of ${name}`}><Eye size={19} aria-hidden /></button>
      <button type="button" disabled={!inStock || busy} className="icon-btn bg-grape text-white hover:!bg-violet disabled:opacity-40" onClick={() => (only ? add(only, 1, name) : setQuick(slug))} aria-label={only ? `Add ${name} to cart` : `Choose a size of ${name}`}><Plus size={22} aria-hidden /></button>
    </div>
  );
}
