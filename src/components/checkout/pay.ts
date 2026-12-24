"use client";
import { post } from "@/components/cart/shop-provider";

export type PaymentRequest = { key: string; orderId: string; amount: number; number: string; name: string; email: string; phone: string };
type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void };
declare global { interface Window { Razorpay?: RazorpayCtor } }

const loadScript = () => new Promise<void>((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve();
  s.onerror = () => { s.remove(); reject(new Error("script")); };
  document.head.append(s);
});
/** Opens Razorpay. The result only says what our server verified, never what the browser claims. */
export async function pay(p: PaymentRequest): Promise<"paid" | "processing" | "closed" | "unverified" | "unavailable"> {
  try { await loadScript(); } catch { return "unavailable"; }
  return new Promise((resolve) => {
    new window.Razorpay!({
      key: p.key, order_id: p.orderId, amount: p.amount, currency: "INR", name: "Malik Ice Cream", description: `Order ${p.number}`,
      image: "/logos/malik-logo.webp", prefill: { name: p.name, email: p.email, contact: `+91${p.phone}` }, theme: { color: "#321078" },
      handler: async (r: RazorpayResponse) => { const v = await post<{ status?: "paid" | "processing" }>("/api/payments/verify", r); resolve(v.ok ? v.data.status ?? "processing" : v.status === 0 ? "processing" : "unverified"); },
      modal: { ondismiss: () => resolve("closed") },
    }).open();
  });
}
