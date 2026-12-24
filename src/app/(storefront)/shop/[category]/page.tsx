import { notFound } from "next/navigation";
import { CataloguePage } from "@/components/products/catalogue-page";
import { isHosted } from "@/lib/db";
import { seo } from "@/lib/seo";
import { listCategories } from "@/services/catalogue";

type Props = { params: Promise<{ category: string }> };
const find = async (params: Props["params"]) => { const { category } = await params; return (await listCategories()).find((c) => c.slug === category); };
export const generateStaticParams = async () => (isHosted ? (await listCategories()).map((c) => ({ category: c.slug })) : []);
export async function generateMetadata({ params }: Props) {
  const c = await find(params);
  return c ? seo(c.seo_title || `${c.name}: order online`, c.seo_description || `${c.description} Order ${c.name.toLowerCase()} from Malik Ice Cream for delivery or store pickup.`, `/shop/${c.slug}`) : {};
}
export default async function CategoryPage({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return <CataloguePage q={{ category: c.slug }} page={1} category={c} />;
}
