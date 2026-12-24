"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { inr } from "@/lib/format";
import type { Product } from "@/services/catalogue";
import { useShop } from "@/components/cart/shop-provider";
import { Quantity } from "@/components/cart/parts";
import { WishButton } from "./card-buttons";

export type BuyProduct = Pick<Product, "id" | "name" | "variants">;
export function StockNote({ stock, low }: { stock: number; low: number }) {
  const [text, dot, tone] = stock === 0 ? ["Sold out in this size", "bg-bad", "text-bad"] : stock <= low ? [`Only ${stock} left`, "bg-[#a86f00]", "text-[#7a5200]"] : ["In stock", "bg-good", "text-good"];
  return <p className={`flex items-center gap-2 font-semibold ${tone}`} role="status"><span aria-hidden className={`h-2.5 w-2.5 rounded-full ${dot}`} />{text}</p>;
}
/** Size, quantity, add to cart and buy now. Used on the product page and in quick view. */
export function BuyBox({ product }: { product: BuyProduct }) {
  const { add, busy } = useShop();
  const router = useRouter();
  const [size, setSize] = useState(() => (product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id);
  const [quantity, setQuantity] = useState(1);
  const v = product.variants.find((x) => x.id === size)!;
  const out = v.stock === 0;
  return (
    <div className="grid gap-5">
      <p className="font-display text-4xl font-extrabold tabular-nums" aria-live="polite">{inr(v.price)}</p>
      <fieldset>
        <legend className="label">Size</legend>
        <div className="flex flex-wrap gap-2.5">
          {product.variants.map((x) => (
            <label key={x.id} className={`flex min-h-12 items-center rounded-full border-2 px-5 font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet ${x.id === size ? "border-grape bg-grape text-white" : "border-[#9d8fb5] bg-white hover:border-grape"} ${x.stock === 0 ? "line-through decoration-2" : ""}`}>
              <input type="radio" name={`size-${product.id}`} className="sr-only" checked={x.id === size} onChange={() => { setSize(x.id); setQuantity(1); }} />{x.name}{x.stock === 0 && <span className="sr-only"> (sold out)</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <StockNote stock={v.stock} low={v.low_stock_at} />
      <div className="flex flex-wrap items-center gap-3">
        <Quantity value={quantity} onChange={setQuantity} max={Math.max(1, Math.min(20, v.stock))} label={product.name} disabled={out} />
        <button type="button" className="btn btn-mango flex-1" disabled={busy || out} onClick={() => add(v.id, quantity, product.name)}><ShoppingBag size={20} aria-hidden />{out ? "Sold out" : "Add to cart"}</button>
        <WishButton id={product.id} name={product.name} className="bg-blush" />
      </div>
      {!out && <button type="button" className="btn btn-line text-grape" disabled={busy} onClick={async () => { if (await add(v.id, quantity, product.name, false)) router.push("/checkout"); }}>Buy now</button>}
    </div>
  );
}
