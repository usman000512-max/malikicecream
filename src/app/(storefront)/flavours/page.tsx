import Image from "next/image";
import Link from "next/link";
import { absolute, breadcrumbs, JsonLd, seo } from "@/lib/seo";
import { listFlavours } from "@/services/catalogue";
import { Drip } from "@/components/ui/drip";
import { PageHead } from "@/components/ui/bits";
import { Stagger } from "@/components/animations/motion";

export const metadata = seo("Ice cream flavours, from vanilla to kesar pista", "Vanilla, strawberry, chocolate, mango, butterscotch, cookies and cream, kesar pista, black currant, coffee and seasonal ice cream flavours.", "/flavours");
export default async function Flavours() {
  const flavours = await listFlavours();
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Flavours", "/flavours"]]), { "@type": "ItemList", name: "Ice cream flavours", itemListElement: flavours.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: absolute(`/flavours/${f.slug}`) })) }] }} />
      <PageHead title="Every flavour in the freezer" text="Start with the one you always have. Then try the one next to it." trail={[{ name: "Flavours" }]} />
      <Drip from="var(--color-grape)" to="var(--color-cream)" />
      <Stagger className="wrap grid gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-6">
        {flavours.map((f, i) => (
          <Link data-card key={f.id} href={`/flavours/${f.slug}`} className={`group relative isolate flex min-h-64 items-start overflow-hidden rounded-panel p-7 ${i % 5 < 2 ? "lg:col-span-3 lg:min-h-80 lg:p-10" : "lg:col-span-2"}`} style={{ background: f.colour, color: f.ink }}>
            <div className="relative z-10 max-w-[56%]"><h2 className={i % 5 < 2 ? "h-lg" : "h-md"}>{f.name}</h2><p className="mt-2 font-semibold">{f.tagline}</p></div>
            <span className={`absolute -bottom-6 -right-3 transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-3 ${i % 5 < 2 ? "h-[92%] w-[52%]" : "h-[82%] w-[58%]"}`}><Image src={f.image} alt="" fill quality={65} loading={i < 2 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} sizes="(min-width:1024px) 260px, (min-width:640px) 200px, 160px" className="object-contain object-right-bottom" /></span>
          </Link>
        ))}
      </Stagger>
    </>
  );
}
