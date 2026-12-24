import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { can, ROLES } from "@/lib/permissions";
import { AdminNav } from "@/components/admin/admin-nav";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Malik admin" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin("dashboard");
  const links = ([["Overview", "/admin", "dashboard"], ["Orders", "/admin/orders", "orders"], ["Products", "/admin/products", "catalogue"], ["Categories and flavours", "/admin/categories", "catalogue"], ["Inventory", "/admin/inventory", "catalogue"], ["Offers", "/admin/promotions", "promotions"], ["Customers", "/admin/customers", "customers"], ["Reviews", "/admin/reviews", "reviews"], ["Content", "/admin/content", "content"], ["Analytics", "/admin/analytics", "analytics"], ["Settings", "/admin/settings", "settings"]] as const)
    .filter(([, , p]) => can(user.role, p)).map(([name, href]) => ({ name, href }));
  return <div className="min-h-dvh bg-[#f6f2fd] lg:grid lg:grid-cols-[15.5rem_1fr]"><AdminNav links={links} name={user.full_name || user.email} role={ROLES[user.role]} /><main className="min-w-0 px-5 py-8 lg:px-10">{children}</main></div>;
}
