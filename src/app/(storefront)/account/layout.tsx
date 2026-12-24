import { requireUser } from "@/lib/auth";
import { AccountNav } from "@/components/navigation/account-nav";
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  return <div className="wrap grid gap-8 pb-20 pt-16 lg:pt-20 lg:grid-cols-[15rem_1fr] lg:gap-12"><AccountNav isAdmin={Boolean(user.role)} /><div className="min-w-0">{children}</div></div>;
}
