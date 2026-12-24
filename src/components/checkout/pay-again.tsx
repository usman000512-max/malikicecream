"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { post, useShop } from "@/components/cart/shop-provider";
import { pay, type PaymentRequest } from "./pay";

export function PayAgain({ order, token, total }: { order: string; token: string; total: string }) {
  const router = useRouter();
  const { refresh } = useShop();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  return <><button type="button" className="btn btn-grape" disabled={busy} onClick={async () => {
    setBusy(true); setProblem("");
    const r = await post<{ payment: PaymentRequest }>("/api/payments/start", { order, key: token });
    if (!r.ok) { setProblem(r.data.message ?? "Try again."); setBusy(false); return; }
    const outcome = await pay(r.data.payment);
    setBusy(false);
    router.replace(`/order-success?order=${order}&key=${token}${outcome === "paid" ? "" : `&result=${outcome}`}`); router.refresh(); refresh();
  }}>{busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}Pay {total}</button>{problem && <p role="alert" className="mt-3 font-semibold">{problem}</p>}</>;
}
export function WaitForPayment() {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), 4000); const stop = setTimeout(() => clearInterval(t), 180_000); return () => { clearInterval(t); clearTimeout(stop); }; }, [router]);
  return <p className="flex items-center gap-2 font-semibold"><LoaderCircle size={20} className="animate-spin" aria-hidden />Waiting for confirmation</p>;
}
