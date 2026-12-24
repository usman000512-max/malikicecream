import type { MetadataRoute } from "next";
import { POLICY_PAGES } from "@/lib/default-pages";
import { absolute } from "@/lib/seo";
import { listCategories, listFlavours, listProducts } from "@/services/catalogue";
import { listBlogCategories, listPosts } from "@/services/content";
export const revalidate = 3600;
/** Public pages worth finding. Sample posts and empty categories stay out until they have real content. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, flavours, categories, allPosts, blogCategories] = await Promise.all([listProducts({ limit: 5000 }), listFlavours(), listCategories(), listPosts(undefined, 5000), listBlogCategories()]);
  const posts = allPosts.filter((p) => !p.is_sample);
  const newest = products.reduce<Date | undefined>((d, p) => { const x = new Date(p.updated_at); return !d || x > d ? x : d; }, undefined);
  return [
    { url: absolute("/"), lastModified: newest }, { url: absolute("/shop"), lastModified: newest },
    ...categories.filter((c) => products.some((p) => p.categories.some((x) => x.slug === c.slug))).map((c) => ({ url: absolute(`/shop/${c.slug}`), lastModified: new Date(c.updated_at) })),
    { url: absolute("/flavours") }, ...flavours.map((f) => ({ url: absolute(`/flavours/${f.slug}`), lastModified: new Date(f.updated_at), ...(f.image && { images: [absolute(f.image)] }) })),
    ...products.map((p) => ({ url: absolute(`/product/${p.slug}`), lastModified: new Date(p.updated_at), images: p.images.map((i) => absolute(i.url)) })),
    ...["/offers", "/stores", "/about", "/contact", "/faq", "/reviews"].map((p) => ({ url: absolute(p) })),
    ...(posts.length ? [{ url: absolute("/blog") }] : []), ...blogCategories.filter((c) => posts.some((p) => p.category_slug === c.slug)).map((c) => ({ url: absolute(`/blog/category/${c.slug}`) })),
    ...posts.map((p) => ({ url: absolute(`/blog/${p.slug}`), lastModified: new Date(p.updated_at) })),
    ...Object.keys(POLICY_PAGES).map((p) => ({ url: absolute(`/${p}`) })),
  ];
}
