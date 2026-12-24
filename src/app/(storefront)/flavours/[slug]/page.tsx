import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { breadcrumbs, JsonLd, seo } from "@/lib/seo";
import { isHosted } from "@/lib/db";
import { FLAVOUR_GUIDES } from "@/lib/guides";
import { Markdown } from "@/components/ui/markdown";
import { listFlavours, listProducts } from "@/services/catalogue";
import { ProductCard } from "@/components/products/product-card";
import { Stagger } from "@/components/animations/motion";
import { Breadcrumbs, Empty } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";

export const generateStaticParams = async () => (isHosted ? (await listFlavours()).map((f) => ({ slug: f.slug })) : []);
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => { const { slug } = await params; return (await listFlavours()).find((f) => f.slug === slug); };
export async function generateMetadata({ params }: Props) { const f = await find(params); return f ? seo(f.seo_title || (f.slug === "seasonal" ? "Seasonal ice cream flavours" : `${f.name} ice cream`), f.seo_description || `${f.description} See every ${f.slug === "seasonal" ? "seasonal" : f.name.toLowerCase()} ice cream and what it goes with.`, `/flavours/${f.slug}`) : {}; }

export default async function FlavourPage({ params }: Props) {
  const f = await find(params);
  if (!f) notFound();
  const all = await listFlavours();
  const products = await listProducts({ flavour: f.slug });
  const next = all[(all.findIndex((x) => x.id === f.id) + 1) % all.length];
  return (
    <>
      <JsonLd data={breadcrumbs([["Flavours", "/flavours"], [f.name, `/flavours/${f.slug}`]])} />
      <div style={{ background: f.colour, color: f.ink, ["--focus" as string]: f.ink }}>
        <div className="wrap grid items-center gap-6 pt-14 md:grid-cols-2 lg:pt-20">
          <div className="pb-4 md:pb-16"><div className="[&_*]:!text-current"><Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Flavours", href: "/flavours" }, { name: f.name }]} /></div>
            <h1 className="mt-5 text-[clamp(3.4rem,9vw,7rem)] leading-[0.9]">{f.name}</h1>
            <p className="mt-4 font-display text-2xl font-bold">{f.tagline}</p><p className="mt-3 max-w-md text-lg">{f.description}</p>
            {products[0] && <Link href={`/product/${products[0].slug}`} className={`btn mt-7 ${f.ink.toUpperCase() === "#FFFFFF" ? "btn-mango" : "btn-grape"}`}>Order {products[0].name}</Link>}
          </div>
          <div className="relative mx-auto h-80 w-full max-w-lg md:h-[32rem]"><Image src={f.image} alt={`${f.name} ice cream`} fill preload fetchPriority="high" sizes="(min-width:768px) 370px, 230px" className="object-contain object-bottom drop-shadow-2xl" /></div>
        </div>
      </div>
      <Drip from={f.colour} to="var(--color-cream)" />
      <section className="wrap pb-16" aria-labelledby="with"><h2 id="with" className="h-lg mb-8">Made with {f.slug === "seasonal" ? "what is in season" : f.name.toLowerCase()}</h2>
        {products.length ? <Stagger className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</Stagger>
          : <Empty image="/graphics/star.webp" title="Nothing on sale right now" text="This flavour is taking a break. The others are not."><Link href="/shop" className="btn btn-pink">See all ice creams</Link></Empty>}
        {(f.guide || FLAVOUR_GUIDES[f.slug]) && <div className="mt-16 rounded-panel bg-white p-7 md:p-10"><Markdown text={f.guide || FLAVOUR_GUIDES[f.slug]} /></div>}
        <Link href={`/flavours/${next.slug}`} className="btn btn-line mt-12 text-grape">Next flavour: {next.name}</Link>
      </section>
    </>
  );
}
