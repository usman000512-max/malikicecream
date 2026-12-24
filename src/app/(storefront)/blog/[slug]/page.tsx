import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { day } from "@/lib/format";
import { absolute, breadcrumbs, JsonLd, seo } from "@/lib/seo";
import { isHosted } from "@/lib/db";
import { getPost, listPosts } from "@/services/content";
import { Breadcrumbs, SampleTag } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { Drip } from "@/components/ui/drip";
export const generateStaticParams = async () => (isHosted ? (await listPosts()).map((p) => ({ slug: p.slug })) : []);
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) { const p = await getPost((await params).slug); return p ? seo(p.seo_title || p.title, p.seo_description || p.excerpt, `/blog/${p.slug}`, undefined, p.is_sample) : {}; }
export default async function PostPage({ params }: Props) {
  const p = await getPost((await params).slug); if (!p) notFound();
  const more = (await listPosts()).filter((x) => x.id !== p.id).slice(0, 3);
  return (<>
    <JsonLd data={{ "@graph": [breadcrumbs([["Blog", "/blog"], [p.title, `/blog/${p.slug}`]]), { "@type": "Article", headline: p.title, description: p.excerpt, datePublished: new Date(p.published_at).toISOString(), dateModified: new Date(p.updated_at).toISOString(), mainEntityOfPage: absolute(`/blog/${p.slug}`), ...(p.cover && { image: absolute(p.cover) }), author: { "@type": "Organization", name: "Malik Ice Cream", url: absolute("/") }, publisher: { "@type": "Organization", name: "Malik Ice Cream", logo: { "@type": "ImageObject", url: absolute("/logos/icon-512.png") } } }] }} />
    <article><header className="bg-blush"><div className="wrap grid items-end gap-6 pt-14 lg:pt-20 md:grid-cols-[1.3fr_1fr]"><div className="pb-8"><Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: p.title }]} /><h1 className="h-xl mt-6">{p.title}</h1><p className="mt-4 text-xl">{p.excerpt}</p><p className="mt-5 flex flex-wrap items-center gap-3 font-semibold">{day(p.published_at)}{p.is_sample && <SampleTag>Sample post</SampleTag>}</p></div>{p.cover && <div className="relative h-72 md:h-96"><Image src={p.cover} alt="" fill preload fetchPriority="high" sizes="(min-width:768px) 300px, 210px" className="object-contain object-bottom" /></div>}</div></header>
      <Drip from="var(--color-blush)" to="var(--color-cream)" /><div className="wrap max-w-3xl pb-16"><Markdown text={p.body} /></div></article>
    <section aria-labelledby="more" className="bg-white py-16"><div className="wrap"><h2 id="more" className="h-lg mb-6">Keep reading</h2><ul className="grid gap-5 md:grid-cols-3">{more.map((m) => <li key={m.id}><Link href={`/blog/${m.slug}`} className="flex h-full flex-col rounded-card bg-cream p-7 hover:bg-lilac"><span className="text-sm font-semibold">{m.category}</span><span className="h-md mt-2 font-display font-extrabold leading-tight">{m.title}</span></Link></li>)}</ul></div></section></>);
}
