"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import { useShop } from "@/components/cart/shop-provider";
import type { Product } from "@/services/catalogue";
import { BuyBox } from "./buy-box";

export function QuickView() {
  const { quick, setQuick } = useShop();
  const [product, setProduct] = useState<Product | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!quick) return;
    let live = true;
    setProduct(null); setFailed(false);
    fetch(`/api/products/${quick}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((p) => live && setProduct(p)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [quick]);
  return (
    <Dialog open={Boolean(quick)} onClose={() => setQuick(null)} title={product?.name ?? "Quick view"} hideTitle>
      <div className="grid overflow-y-auto md:grid-cols-2">
        <div className="relative isolate min-h-64 md:min-h-[30rem]" style={{ background: product?.flavour?.colour ?? "#f1e4d5" }}>
          {product?.images[0] && <span className="cup-shadow absolute inset-[8%] z-0"><Image src={product.images[0].url} alt={product.images[0].alt} fill sizes="(min-width:768px) 27rem, 100vw" className="object-contain" /></span>}
        </div>
        <div className="p-6 md:p-9 md:pt-16">
          {failed && <p role="alert" className="font-semibold text-bad">This product could not be loaded. Close this and try again.</p>}
          {!product && !failed && <div aria-label="Loading" className="grid gap-4"><div className="skeleton h-9 w-3/4" /><div className="skeleton h-5" /><div className="skeleton h-32" /></div>}
          {product && <>
            <h2 className="h-md">{product.name}</h2>
            <p className="mb-5 mt-2 text-soft">{product.short_description}</p>
            <BuyBox product={product} />
            <Link href={`/product/${product.slug}`} onClick={() => setQuick(null)} className="link mt-5 inline-block">Ingredients, storage and reviews</Link>
          </>}
        </div>
      </div>
    </Dialog>
  );
}
