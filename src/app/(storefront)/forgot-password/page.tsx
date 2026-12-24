import Link from "next/link";
import { connection } from "next/server";
import { seo } from "@/lib/seo";
import { ForgotForm } from "@/components/forms/auth-forms";
import { AuthCard } from "@/components/layout/auth-card";
export const metadata = seo("Forgot password", "Reset your password.", "/forgot-password", undefined, true);
export default async function Forgot() { await connection(); /* private pages need a per-visit script code, see proxy.ts */ return <AuthCard title="Forgot your password?" text="Enter your email and we will send a link to set a new one." image="/products/cookies.webp" colour="#8CCBF0"><ForgotForm /><p className="mt-7"><Link className="link" href="/login">Back to sign in</Link></p></AuthCard>; }
