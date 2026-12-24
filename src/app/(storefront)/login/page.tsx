import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { seo } from "@/lib/seo";
import { LoginForm } from "@/components/forms/auth-forms";
import { AuthCard } from "@/components/layout/auth-card";
export const metadata = seo("Sign in", "Sign in to your Malik Ice Cream account.", "/login", undefined, true);
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const { next, expired } = await searchParams; const to = safeNext(next);
  if (await getUser()) redirect(to);
  return <AuthCard title="Welcome back">{expired && <p role="alert" className="mb-5 font-semibold text-bad">That link has expired. Sign in, or ask for a new one.</p>}<LoginForm next={to} /><p className="mt-7">New here? <Link className="link" href={`/register?next=${encodeURIComponent(to)}`}>Create an account</Link></p></AuthCard>;
}
