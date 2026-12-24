import { requireAdmin } from "@/lib/auth";
import { allCategories, allFlavours } from "@/services/admin";
import { ProductForm } from "@/components/admin/product-form";
import { AdminHead } from "@/components/admin/ui";
export const metadata = { title: "New product" };
export default async function NewProduct() { await requireAdmin("catalogue"); const [c, f] = await Promise.all([allCategories(), allFlavours()]); return <><AdminHead title="New product" /><ProductForm categories={c} flavours={f} /></>; }
