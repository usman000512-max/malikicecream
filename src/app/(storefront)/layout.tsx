import { StoreShell } from "@/components/layout/store-shell";
/** Public pages are built once and served from cache. Admin changes refresh them at once; this covers dates that pass, like an offer ending. */
export const revalidate = 300;
export default function StoreLayout({ children }: { children: React.ReactNode }) { return <StoreShell>{children}</StoreShell>; }
