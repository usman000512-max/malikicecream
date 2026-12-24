import Image from "next/image";
import Link from "next/link";
import { seo } from "@/lib/seo";
import { getSettings } from "@/services/settings";
import { HeroStage, Parallax, Pop } from "@/components/animations/motion";
import { Letters } from "@/components/animations/letters";
import { Drip } from "@/components/ui/drip";
import { Breadcrumbs, SampleTag } from "@/components/ui/bits";

export const metadata = seo("About us: made with love, served with happiness", "Who Malik Ice Cream is for, how we think about ingredients and freshness, and how the brand got here.", "/about");
export default async function About() {
  const { about } = await getSettings();
  return (
    <>
      <HeroStage className="on-dark relative isolate overflow-hidden bg-grape text-white">
        <div className="wrap pt-14 lg:pt-20"><Breadcrumbs dark trail={[{ name: "Home", href: "/" }, { name: "About us" }]} />
          <h1 className="mt-6 text-[clamp(2.7rem,9vw,7.6rem)] uppercase leading-[0.88] tracking-[-0.03em]"><span className="block"><Letters text="Made with love." /></span><span className="block text-pink"><Letters text="Served with happiness." /></span></h1>
          <p className="mt-7 max-w-2xl text-2xl leading-snug">{about.intro}</p>
          <Parallax amount={10} className="mt-12 aspect-[4/3] rounded-t-[60px] sm:aspect-[21/10]"><Image src="/images/family.webp" alt="A family laughing over cups of Malik ice cream" width={1672} height={941} preload fetchPriority="high" quality={65} sizes="(min-width:1280px) 80rem, 94vw" className="h-[116%] w-full object-cover" /></Parallax>
        </div>
      </HeroStage>
      <section aria-labelledby="our-story" className="bg-white py-20"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <h2 id="our-story" className="h-lg">Our story</h2>
        <div>{about.is_sample && <SampleTag />}<p className="mt-3 whitespace-pre-line font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-snug">{about.story}</p></div>
      </div></section>
      <section aria-labelledby="philosophy" className="grid bg-pink lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[36rem]"><Image src="/images/serving.webp" alt="A server handing over a strawberry cup" fill quality={65} sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
        <div className="grid content-center p-8 md:p-16"><h2 id="philosophy" className="h-lg">What we think ice cream is for</h2><p className="mt-5 max-w-xl text-xl leading-relaxed">{about.philosophy}</p></div>
      </section>
      <section className="wrap grid gap-14 py-24 lg:grid-cols-2" aria-label="Quality and freshness">
        {([["Quality and ingredients", about.quality, "/graphics/vanilla.webp", 565, 383], ["Fresh, and kept that way", about.freshness, "/graphics/mango.webp", 630, 499]] as const).map(([t, x, img, w, h], i) => <div key={t} className={i ? "lg:mt-24" : ""}><Pop><Image src={img} alt="" width={w} height={h} quality={65} sizes="230px" className="h-44 w-auto" /></Pop><h2 className="h-lg mt-6">{t}</h2><p className="mt-4 max-w-lg text-xl leading-relaxed">{x}</p>{about.is_sample && <div className="mt-4"><SampleTag /></div>}</div>)}
      </section>
      <Drip from="var(--color-cream)" to="var(--color-violet)" />
      <section aria-labelledby="timeline" className="on-dark bg-violet pb-16 pt-4 text-white"><div className="wrap"><div className="flex flex-wrap items-center gap-4"><h2 id="timeline" className="h-lg">How we got here</h2>{about.is_sample && <SampleTag />}</div>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">{about.timeline.map((t, i) => <li key={i} className="border-t-4 border-mango pt-5"><p className="font-display text-3xl font-extrabold text-mango">{t.when}</p><h3 className="mt-1 text-2xl">{t.title}</h3><p className="mt-2 text-white/95">{t.text}</p></li>)}</ol></div></section>
      <Drip from="var(--color-violet)" to="var(--color-cream)" />
      <section className="wrap pb-16 text-center"><h2 className="h-xl">Enough about us</h2><p className="mt-3 text-xl">The ice cream explains it better.</p><Link href="/shop" className="btn btn-pink mt-7">Browse ice creams</Link></section>
    </>
  );
}
