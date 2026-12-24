import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/ui/blog-index";
import { isHosted } from "@/lib/db";
import { seo } from "@/lib/seo";
import { listBlogCategories, listPosts } from "@/services/content";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => { const { slug } = await params; return (await listBlogCategories()).find((c) => c.slug === slug); };
export const generateStaticParams = async () => (isHosted ? (await listBlogCategories()).map((c) => ({ slug: c.slug })) : []);
export async function generateMetadata({ params }: Props) {
  const c = await find(params);
  if (!c) return {};
  const posts = await listPosts(c.slug);
  const base = seo(c.name, `${c.name} from the Malik Ice Cream blog.`, `/blog/category/${c.slug}`);
  // Nothing but samples, or nothing at all, is not worth a search result.
  return posts.some((p) => !p.is_sample) ? base : { ...base, robots: { index: false, follow: true } };
}
export default async function BlogCategory({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return <BlogIndex current={c} />;
}
