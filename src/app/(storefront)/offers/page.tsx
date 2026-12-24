import Image from "next/image";
import Link from "next/link";
import { seo } from "@/lib/seo";
import { day, inr } from "@/lib/format";
import { listOffers, listProducts } from "@/services/catalogue";
import { CopyCode } from "@/components/products/copy-code";
import { ProductCard } from "@/components/products/product-card";
import { DripOver } from "@/components/ui/drip";
import { Breadcrumbs } from "@/components/ui/bits";
import { HeroStage, Stagger } from "@/components/animations/motion";
import { Letters } from "@/components/animations/letters";

export const metadata = seo("Ice cream offers and combo packs", "Current offers at Malik Ice Cream, including buy any 2 cups, get 1 free, family packs and coupon codes.", "/offers");
export default async function Offers() {
  const [offers, packs, seasonal] = await Promise.all([listOffers(), listProducts({ category: "family-packs" }), listProducts({ category: "seasonal", limit: 4 })]);
  const combo = offers.find((o) => o.kind === "bundle" && o.auto_apply);
  const others = offers.filter((o) => o !== combo);
  const share = [...packs, ...seasonal.filter((s) => !packs.some((p) => p.id === s.id))].slice(0, 4);
  return (
    <>
      <HeroStage className="relative isolate overflow-hidden bg-pink">
        <div aria-hidden className="absolute -right-24 -top-28 -z-10 h-[34rem] w-[34rem] rounded-[45%_55%_60%_40%] bg-mango" />
        <div data-parallax="-80" aria-hidden className="absolute left-[46%] top-12 w-14"><Image src="/graphics/star.webp" alt="" width={120} height={118} sizes="56px" className="bob" /></div>
        <div className="wrap grid items-center gap-6 pb-24 pt-14 lg:pt-20 lg:grid-cols-2">
          <div className="pb-6"><Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Offers" }]} />
            {combo ? <><h1 className="mt-5 text-[clamp(3rem,7.4vw,6.2rem)] leading-[0.9]"><Letters text={combo.title} /></h1><p className="mt-5 max-w-lg text-xl">{combo.description}</p><Link href="/shop?offer=cups" className="btn btn-grape mt-7">Pick your three cups</Link></>
              : <><h1 className="h-xl mt-5">Offers and combos</h1><p className="mt-4 text-xl">{offers.length ? "Codes you can use today." : "No offers are running today. Family packs are below."}</p></>}
          </div>
          <Image src="/images/combo-cups.webp" alt="Strawberry, chocolate and mango cups" width={1400} height={835} preload fetchPriority="high" quality={65} sizes="(min-width:1024px) 600px, 92vw" className="settle w-full" />
        </div>
        <DripOver to="var(--color-cream)" />
      </HeroStage>
      {others.length > 0 && <section aria-labelledby="codes" className="wrap pb-16"><h2 id="codes" className="h-lg mb-7">Coupon codes</h2>
        <ul className="grid gap-5 md:grid-cols-2">{others.map((o, i) => <li key={o.id} className={`flex flex-col gap-4 rounded-panel p-7 sm:flex-row sm:items-center sm:justify-between md:p-9 ${i % 2 ? "bg-lilac" : "bg-mango"}`}>
          <div><h3 className="h-md">{o.title}</h3><p className="mt-2">{o.description}</p>{(o.min_subtotal > 0 || o.expires_at) && <p className="mt-2 text-sm font-semibold">{o.min_subtotal > 0 && `Minimum order ${inr(o.min_subtotal)}. `}{o.expires_at && `Ends ${day(o.expires_at)}.`}</p>}</div>
          {o.auto_apply ? <p className="font-semibold">Applies by itself</p> : <CopyCode code={o.code} />}</li>)}</ul></section>}
      <section aria-labelledby="packs" className="bg-white py-20"><div className="wrap"><h2 id="packs" className="h-lg">Family packs and seasonal picks</h2><p className="mb-9 mt-3 max-w-xl text-lg text-soft">Tubs for the freezer, trios for the table, and flavours that leave when the fruit does.</p>
        <Stagger className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{share.map((p) => <ProductCard key={p.id} product={p} />)}</Stagger></div></section>
    </>
  );
}
