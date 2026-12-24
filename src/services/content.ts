import "server-only";
import { one, query } from "@/lib/db";

export type Post = { id: string; slug: string; title: string; excerpt: string; body: string; cover: string; category: string | null; category_slug: string | null; is_sample: boolean; published_at: Date | string; updated_at: Date | string; seo_title: string; seo_description: string };
const POSTS = `select b.*, c.name as category, c.slug as category_slug from blog_posts b left join blog_categories c on c.id = b.category_id
  where b.status = 'published' and b.published_at <= now()`;
export const listPosts = (category?: string, limit = 50) =>
  query<Post>(`${POSTS} and ($1::text is null or c.slug = $1::text) order by b.published_at desc limit $2::int`, [category ?? null, limit]);
export const getPost = (slug: string) => one<Post>(`${POSTS} and b.slug = $1`, [slug]);
export const listBlogCategories = () => query<{ id: string; slug: string; name: string }>("select * from blog_categories order by sort");
export const listFaqs = () => query<{ id: string; topic: string; question: string; answer: string }>("select * from faqs where is_active order by array_position(array['Products','Ingredients','Allergies','Delivery','Orders','Payments','Refunds','Storage'], topic), topic, sort");
export const listTestimonials = () => query<{ id: string; name: string; detail: string; quote: string }>("select * from testimonials where is_active order by sort limit 6");
