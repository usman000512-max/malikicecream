import { seo } from "@/lib/seo";
import { ResetForm } from "@/components/forms/auth-forms";
import { AuthCard } from "@/components/layout/auth-card";
export const metadata = { ...seo("New password", "Set a new password.", "/reset-password", undefined, true), referrer: "no-referrer" as const };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) { return <AuthCard title="Set a new password" image="/products/cookies.webp" colour="#8CCBF0"><ResetForm token={(await searchParams).token ?? ""} /></AuthCard>; }
