"use client";
import Link from "next/link";
import { useShop } from "@/components/cart/shop-provider";
import { ReviewForm } from "./review-form";
/** The page is the same for everyone. The form appears once we know someone is signed in. */
export function ReviewGate({ products, back, text }: { products: { id: string; name: string }[]; back: string; text: string }) {
  const { person } = useShop();
  return person.signedIn ? <ReviewForm products={products} /> : <><p className="mb-5">{text}</p><Link href={`/login?next=${back}`} className="btn btn-grape">Sign in to review</Link></>;
}
