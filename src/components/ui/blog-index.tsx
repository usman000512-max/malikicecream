import Image from "next/image";
import Link from "next/link";
import { day } from "@/lib/format";
import { breadcrumbs, JsonLd } from "@/lib/seo";
import { listBlogCategories, listPosts } from "@/services/content";
import { Empty, PageHead, SampleTag } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";

const TINT = ["bg-[#ffecc0]", "bg-blush", "bg-lilac", "bg-[#d6ecfa]"];
export async function BlogIndex({ current }: { current?: { slug: string; name: string } }) {
  const category = current?.slug;
  const [posts, cats] = await Promise.all([listPosts(category), listBlogCategories()]);
  const pill = (on: boolean) => `inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${on ? "bg-grape text-white" : "bg-white hover:bg-lilac"}`;
  return (<>
    <JsonLd data={breadcrumbs([["Blog", "/blog"], ...(current ? [[current.name, `/blog/category/${current.slug}`] as [string, string]] : [])])} />
    <PageHead title={current?.name ?? "Read with a spoon"} text="Recipes, flavour stories and ideas for the end of a meal." trail={[{ name: "Blog", href: current ? "/blog" : undefined }, ...(current ? [{ name: current.name }] : [])]} /><Drip from="var(--color-grape)" to="var(--color-cream)" />
    <div className="wrap pb-16"><ul className="mb-9 flex flex-wrap gap-2"><li><Link href="/blog" aria-current={!category ? "page" : undefined} className={pill(!category)}>Everything</Link></li>{cats.map((c) => <li key={c.id}><Link href={`/blog/category/${c.slug}`} aria-current={category === c.slug ? "page" : undefined} className={pill(category === c.slug)}>{c.name}</Link></li>)}</ul>
      {posts.length ? <div className="grid gap-6 md:grid-cols-2">{posts.map((p, i) => (
        <article key={p.id} className={`group relative grid overflow-hidden rounded-[48px] ${i === 0 ? "md:col-span-2 md:grid-cols-2" : ""} ${TINT[i % 4]}`}>
          <div className={`relative ${i === 0 ? "min-h-72 md:order-2 md:min-h-[26rem]" : "h-64"}`}>{p.cover && <Image src={p.cover} alt="" fill sizes="(min-width:768px) 40rem, 92vw" className="object-contain p-6 transition-transform duration-500 group-hover:scale-105" />}</div>
          <div className="flex flex-col p-8 md:p-10"><p className="flex flex-wrap items-center gap-3 font-semibold">{p.category}{p.is_sample && <SampleTag>Sample post</SampleTag>}</p><h2 className={`mt-3 ${i === 0 ? "h-lg" : "h-md"}`}><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 hover:underline">{p.title}</Link></h2><p className="mt-3 text-lg">{p.excerpt}</p><p className="mt-auto pt-5 text-sm">{day(p.published_at)}</p></div>
        </article>))}</div> : <Empty title="Nothing here yet" text="There are no posts in this category."><Link href="/blog" className="btn btn-pink">See every post</Link></Empty>}
    </div></>);
}
