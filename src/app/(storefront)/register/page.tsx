import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { seo } from "@/lib/seo";
import { RegisterForm } from "@/components/forms/auth-forms";
import { AuthCard } from "@/components/layout/auth-card";
export const metadata = seo("Create an account", "Save addresses, track orders and reorder favourites.", "/register", undefined, true);
export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const to = safeNext((await searchParams).next);
  if (await getUser()) redirect(to);
  return <AuthCard title="Create an account" text="Save addresses, track orders and reorder in two taps." image="/products/mango.webp" colour="var(--color-mango)"><RegisterForm next={to} /><p className="mt-7">Have an account? <Link className="link" href={`/login?next=${encodeURIComponent(to)}`}>Sign in</Link></p></AuthCard>;
}
