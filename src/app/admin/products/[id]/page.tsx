import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminProduct, allCategories, allFlavours } from "@/services/admin";
import { ProductForm } from "@/components/admin/product-form";
import { AdminHead } from "@/components/admin/ui";
export const metadata = { title: "Edit product" };
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireAdmin("catalogue"); const { id } = await params; const [p, c, f, { created }] = await Promise.all([adminProduct(id), allCategories(), allFlavours(), searchParams]); if (!p) notFound();
  return <><AdminHead title={p.name}>{p.status === "active" && <Link href={`/product/${p.slug}`} className="btn btn-line btn-sm text-grape">View in shop</Link>}</AdminHead>{created && <p role="status" className="mb-5 rounded-2xl bg-[#d9f3e3] px-5 py-3 font-semibold text-good">Product created.{p.status !== "active" && " It stays hidden until you set the status to On sale."}</p>}<ProductForm key={JSON.stringify([p.variants, p.images])} product={p} categories={c} flavours={f} /></>;
}
