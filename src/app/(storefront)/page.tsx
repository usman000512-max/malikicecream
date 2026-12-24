import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, Rows3, Store, TriangleAlert } from "lucide-react";
import { HeroStage, Parallax, Pop, Stagger } from "@/components/animations/motion";
import { Letters } from "@/components/animations/letters";
import { ProductCard } from "@/components/products/product-card";
import { Drip, DripOver } from "@/components/ui/drip";
import { Stars } from "@/components/ui/bits";
import { absolute, JsonLd, seo } from "@/lib/seo";
import { listCategories, listFlavours, listOffers, listProducts, listReviews } from "@/services/catalogue";
import { listTestimonials } from "@/services/content";
import { getSettings } from "@/services/settings";

export const metadata = seo("Malik Ice Cream: order ice cream cups, tubs and cakes online", "Strawberry, chocolate, mango, kesar pista and more. Order Malik ice cream cups, cones, sundaes, tubs and cakes for delivery or store pickup.", "/");
metadata.title = { absolute: String(metadata.title) };

const FLOATS = [
  ["/graphics/scoop-strawberry.webp", "left-[1%] top-[12%] w-[17%]"], ["/graphics/scoop-mango.webp", "right-[3%] top-[3%] w-[16%]"],
  ["/graphics/scoop-pista.webp", "right-[-2%] top-[46%] w-[13%]"], ["/graphics/star.webp", "left-[13%] top-[43%] w-[9%]"],
  ["/graphics/chocolate.webp", "left-[-3%] bottom-[14%] w-[19%]"], ["/graphics/star.webp", "right-[20%] top-[-1%] w-[5%]"],
] as const;

export default async function Home() {
  const [settings, best, featured, flavours, categories, offers, testimonials, reviews] = await Promise.all([
    getSettings(), listProducts({ bestseller: true, limit: 4 }), listProducts({ featured: true, limit: 12 }), listFlavours(), listCategories(), listOffers(), listTestimonials(), listReviews(undefined, 3)]);
  const { hero, about, brand } = settings;
  const rest = featured.filter((p) => !p.is_bestseller && !p.counts_for_combo).slice(0, 4);
  const combo = offers.find((o) => o.kind === "bundle");
  const voices = testimonials.length ? testimonials.map((t) => ({ id: t.id, text: t.quote, name: t.name, detail: t.detail, rating: null as number | null }))
    : reviews.map((r) => ({ id: r.id, text: r.body, name: r.name, detail: r.product_name, rating: r.rating }));

  return (
    <>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": absolute("/#brand"), name: brand.name, url: absolute("/"), logo: absolute("/logos/icon-512.png"), slogan: brand.tagline, ...(brand.email && { email: brand.email }), ...(brand.phone && { telephone: brand.phone }), sameAs: [brand.instagram, brand.facebook, brand.youtube].filter(Boolean) },
        { "@type": "WebSite", name: brand.name, url: absolute("/"), inLanguage: "en-IN", publisher: { "@id": absolute("/#brand") }, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: absolute("/shop?q={search_term_string}") }, "query-input": "required name=search_term_string" } }] }} />

      {/* Hero */}
      <HeroStage className="on-dark relative isolate overflow-hidden bg-grape text-white">
        <svg aria-hidden viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice" className="absolute -bottom-10 right-0 -z-10 h-[62%] w-full lg:h-[108%] lg:w-[62%]">
          <path fill="var(--color-violet)" d="M905 40C800 10 760 90 660 90S470 20 390 120s20 170-60 260S90 470 60 620s90 190 80 300h770Z" />
          <path fill="var(--color-pink)" d="M905 420c-90-40-140 40-230 30S520 390 450 480s10 130-70 200-150 60-160 240h690Z" />
        </svg>
        <div className="wrap grid items-center gap-4 pb-28 pt-14 lg:min-h-[47rem] lg:grid-cols-[1.02fr_1fr] lg:pb-40 lg:pt-10">
          <div className="relative z-10">
            <h1 className="text-[clamp(3.5rem,14vw,5.6rem)] uppercase leading-[0.84] tracking-[-0.035em] lg:text-[clamp(5rem,8.1vw,7.6rem)]">
              <span className="block"><Letters text={hero.line1} /></span>
              <span className="block text-mango"><Letters text={hero.line2} /></span>
              <span className="block text-[1.16em] text-pink"><Letters text={hero.line3} /></span>
            </h1>
            <p className="mt-6 max-w-md text-xl leading-snug text-white">{hero.copy}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/flavours" className="btn btn-pink pr-2">Explore flavours<span className="grid h-9 w-9 place-items-center rounded-full bg-white text-grape"><ArrowRight size={18} aria-hidden /></span></Link>
              <Link href="/shop" className="btn btn-mango">Order now</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[25rem] sm:max-w-[31rem] lg:max-w-none">
            <Image src="/graphics/milk-splash.webp" alt="" width={1711} height={852} quality={65} sizes="(min-width:1024px) 640px, 420px" className="absolute -bottom-[5%] left-[-8%] w-[116%] max-w-none" />
            <div data-parallax="9" className="absolute inset-[5%_6%_7%]"><div className="settle absolute inset-0"><span aria-hidden className="absolute inset-x-[4%] bottom-[-3%] h-[16%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(36_10_90/.55),transparent)]" /><Image src={hero.image || "/products/strawberry.webp"} alt="Strawberry ice cream with syrup and fresh berries in a purple Malik cup" fill preload fetchPriority="high" sizes="(min-width:1280px) 520px, (min-width:1024px) 42vw, 320px" className="object-contain" /></div></div>
            {FLOATS.map(([src, at], i) => <div key={i} data-parallax={-60 - (i % 3) * 50} aria-hidden className={`absolute ${at}`}><Image src={src} alt="" width={240} height={230} sizes="(min-width:1024px) 120px, 70px" className={`h-auto w-full ${i % 2 ? "bob-b" : "bob"}`} /></div>)}
            {combo && <Link href="/offers" className="absolute bottom-[4%] right-0 rounded-3xl bg-white px-5 py-3 text-ink shadow-lift transition-transform hover:-translate-y-1 lg:right-[2%]"><span className="block font-display text-2xl font-extrabold leading-none text-pink-ink">2 + 1 free</span><span className="text-sm font-semibold">on every cup</span></Link>}
          </div>
        </div>
        <DripOver to="var(--color-cream)" />
      </HeroStage>

      {/* Best sellers */}
      <section aria-labelledby="best" className="wrap pb-20 pt-6">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <h2 id="best" className="h-lg max-w-xl">The ones that go first</h2>
          <Link href="/shop" className="btn btn-line text-grape">See all ice creams</Link>
        </div>
        <Stagger className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{best.map((p) => <ProductCard key={p.id} product={p} />)}</Stagger>
      </section>

      {/* Flavours and categories */}
      <section aria-labelledby="flavours" className="later overflow-hidden bg-white py-20">
        <div className="wrap"><h2 id="flavours" className="h-lg">What are you in the mood for?</h2>
          <ul className="mt-6 flex flex-wrap gap-2.5">{categories.map((c) => <li key={c.id}><Link href={`/shop/${c.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-lilac px-4 font-semibold text-grape transition-colors hover:bg-grape hover:text-white">{c.name}</Link></li>)}</ul>
        </div>
        <div className="no-bar mt-10 overflow-x-auto pb-4" tabIndex={0} role="region" aria-label="Flavours, scroll sideways">
          <ul className="mx-auto flex w-max gap-3 px-5 lg:h-[25rem] lg:w-[min(100%-2.5rem,88rem)] lg:px-0">
            {flavours.map((f) => (
              <li key={f.id} className="w-40 flex-none transition-[flex-grow] duration-500 ease-out lg:w-auto lg:flex-1 lg:focus-within:grow-[2.6] lg:hover:grow-[2.6]">
                <Link href={`/flavours/${f.slug}`} className="relative isolate flex h-72 flex-col items-center overflow-hidden rounded-[80px] px-1 pt-9 text-center lg:h-full" style={{ background: f.colour, color: f.ink }}>
                  <span className="relative z-10 font-display text-xl font-extrabold leading-[1.05] lg:text-lg xl:text-xl">{f.name}</span>
                  <span className="absolute bottom-5 left-1/2 z-0 h-44 w-[8.5rem] -translate-x-1/2 lg:bottom-8 lg:h-56 lg:w-44"><Image src={f.image} alt="" fill quality={65} sizes="(min-width:1024px) 170px, 130px" className="object-contain object-bottom" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Combo */}
      {combo && (
        <section aria-labelledby="combo" className="bg-white pb-24">
          <div className="wrap relative isolate grid items-center gap-6 rounded-[48px] bg-pink px-6 pt-10 md:px-12 lg:grid-cols-[1fr_1.15fr] lg:pt-0">
            <div className="lg:py-14">
              <h2 id="combo" className="h-xl">{combo.title}</h2>
              <p className="mt-4 max-w-md text-lg">{combo.description}</p>
              <Link href="/shop?offer=cups" className="btn btn-grape mt-7">Pick your three cups</Link>
            </div>
            <div className="relative -mb-7 lg:-mt-16">
              <Image src="/images/combo-cups.webp" alt="Strawberry, chocolate and mango ice cream cups" width={1400} height={835} quality={65} sizes="(min-width:1024px) 660px, 82vw" className="w-full" />
              <Pop rotate={9} className="absolute -top-4 right-0 lg:top-2"><Burst><span className="text-[clamp(1.7rem,4vw,2.7rem)] leading-none">2+1</span><span className="text-lg leading-none">free</span></Burst></Pop>
            </div>
          </div>
        </section>
      )}

      {/* Why Malik */}
      <Drip from="#ffffff" to="var(--color-violet)" flip />
      <section aria-labelledby="why" className="later on-dark bg-violet pb-10 text-white">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative">
            <Parallax className="aspect-[4/3] rounded-[48px] rounded-bl-[140px] sm:aspect-[16/11]"><Image src="/images/family.webp" alt="A family laughing over four cups of Malik ice cream at a cafe table" width={1672} height={941} sizes="(min-width:1024px) 46rem, 92vw" quality={65} className="h-[118%] w-full object-cover" /></Parallax>
            <Image src="/graphics/stars.webp" alt="" width={1291} height={682} sizes="200px" className="absolute -bottom-10 -right-2 w-40 lg:w-56" />
          </div>
          <div>
            <h2 id="why" className="h-lg">Easy to order, easier to finish</h2>
            <ul className="mt-7 grid gap-6">
              {([[Rows3, "A size for the occasion", "Cups, cones and sundaes for now. Tubs, trios and cakes for later."], [Clock3, "Arrives when you are in", "Choose a delivery window at checkout, so nobody comes home to a puddle."], [Store, "Or come and get it", "Pick up from a store near you and skip the delivery fee."], [TriangleAlert, "Straight about allergens", "If we have not published allergen details for a flavour, its page says so."]] as const).map(([Icon, title, text]) => (
                <li key={title} className="flex gap-4"><span className="grid h-[3.25rem] w-[3.25rem] flex-none place-items-center rounded-full bg-mango text-ink"><Icon size={24} aria-hidden /></span><div><h3 className="text-2xl">{title}</h3><p className="mt-1 text-white/95">{text}</p></div></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <Drip from="var(--color-violet)" to="var(--color-cream)" />

      {/* Story */}
      <section aria-labelledby="story" className="later wrap grid items-center gap-10 pb-24 pt-6 lg:grid-cols-[1fr_1.25fr]">
        <div><h2 id="story" className="h-lg">Handed over with a smile</h2>
          <p className="mt-5 text-xl leading-relaxed">{about.intro}</p>
          <p className="mt-4 text-lg text-soft">{about.philosophy}</p>
          <Link href="/about" className="btn btn-grape mt-7">Read our story</Link></div>
        <Parallax className="aspect-[5/4] rounded-[48px] rounded-tr-[150px] sm:aspect-[16/11]"><Image src="/images/serving.webp" alt="A server in a purple Malik cap handing a strawberry cup to a girl" width={1672} height={941} sizes="(min-width:1024px) 46rem, 92vw" quality={65} className="h-[118%] w-full object-cover" /></Parallax>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured" className="later bg-white py-20"><div className="wrap">
        <h2 id="featured" className="h-lg mb-9 max-w-2xl">Cakes, cones and things to share</h2>
        <Stagger className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{rest.map((p) => <ProductCard key={p.id} product={p} />)}</Stagger>
      </div></section>

      {/* Testimonials */}
      <section aria-labelledby="voices" className="later bg-white pb-20"><div className="wrap">
        {voices.length ? <>
          <h2 id="voices" className="h-lg mb-8">What people say</h2>
          <ul className="grid gap-5 md:grid-cols-3">{voices.map((v, i) => <li key={v.id} className={`flex flex-col rounded-card p-7 ${["bg-blush", "bg-lilac", "bg-[#ffecc0]"][i % 3]}`}><Stars value={v.rating} /><blockquote className="mt-2 flex-1 text-lg leading-snug">{v.text}</blockquote><p className="mt-5 font-display text-lg font-bold">{v.name}</p><p className="text-sm">{v.detail}</p></li>)}</ul>
        </> : (
          <div className="relative grid items-center gap-6 overflow-hidden rounded-[48px] bg-[#ffecc0] p-8 md:grid-cols-[1fr_auto] md:p-12">
            <div><h2 id="voices" className="h-lg">Had one? Tell us how it was</h2><p className="mt-3 max-w-xl text-lg">Reviews from customers will appear here. Yours can be the first.</p><Link href="/reviews" className="btn btn-grape mt-6">Write a review</Link></div>
            <Image src="/graphics/stars.webp" alt="" width={1291} height={682} sizes="340px" className="hidden w-80 md:block" />
          </div>
        )}
      </div></section>

      {/* Gallery */}
      <section aria-labelledby="gallery" className="later bg-white pb-8"><div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 id="gallery" className="h-lg">From the freezer to the feed</h2>
          {brand.instagram && <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-line text-grape">Follow on Instagram</a>}</div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
          {([["/products/strawberry-scene.webp", "Strawberry cup on a pink plinth", "md:row-span-2 aspect-square md:aspect-auto"], ["/images/family.webp", "Family sharing cups", "aspect-square"], ["/products/chocolate-scene.webp", "Chocolate cup with broken chocolate", "aspect-square md:row-span-2 md:aspect-auto"], ["/products/mango-scene.webp", "Mango cup beside a cut mango", "aspect-square"], ["/images/serving.webp", "Cup being handed over the counter", "aspect-square"], ["/images/shop-sign.webp", "Malik neon sign on a purple wall", "aspect-square"]] as const).map(([src, alt, c]) => <li key={src} className={`relative overflow-hidden rounded-card ${c}`}><Image src={src} alt={alt} fill quality={65} sizes="(min-width:1280px) 310px, (min-width:768px) 24vw, 46vw" className="object-cover transition-transform duration-700 hover:scale-105" /></li>)}
        </ul>
      </div></section>
      <div className="h-14 bg-gradient-to-b from-white to-cream" />
    </>
  );
}
function Burst({ children }: { children: React.ReactNode }) {
  const pts = Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 43 : 50, a = (i / 32) * Math.PI * 2; return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`; }).join(" ");
  return <div className="relative grid h-28 w-28 place-items-center text-ink sm:h-36 sm:w-36"><svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0"><polygon points={pts} fill="var(--color-mango)" stroke="var(--color-mango)" strokeWidth="4" strokeLinejoin="round" /></svg><p className="relative grid justify-items-center font-display font-extrabold">{children}</p></div>;
}
