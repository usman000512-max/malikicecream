import Image from "next/image";
import Link from "next/link";
import { StoreShell } from "@/components/layout/store-shell";
export const metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <StoreShell><div className="wrap grid items-center gap-8 py-20 md:grid-cols-2"><div><h1 className="h-xl">This page melted</h1><p className="mt-4 text-xl">The address may be old or mistyped. The ice cream is still where you left it.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/shop" className="btn btn-pink">Browse ice creams</Link><Link href="/" className="btn btn-line text-grape">Go home</Link></div></div><div className="relative mx-auto h-72 w-full max-w-md md:h-96"><Image src="/graphics/milk-splash.webp" alt="" fill sizes="28rem" className="object-contain drop-shadow-xl" /><Image src="/graphics/scoop-strawberry.webp" alt="" width={232} height={224} className="absolute left-1/2 top-[8%] w-40 -translate-x-1/2 md:w-52" /></div></div></StoreShell>;
}
