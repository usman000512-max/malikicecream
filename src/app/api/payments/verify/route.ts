import { after } from "next/server";
import { z } from "zod";
import { readJson, refuse, reply, sameOrigin } from "@/lib/api";
import { env, razorpayReady } from "@/lib/env";
import { limited } from "@/lib/rate-limit";
import { validPaymentSignature } from "@/lib/signature";
import { clearCurrentCart, recordCapturedPayment } from "@/services/orders";
import { orderConfirmed } from "@/services/email";
import { fetchPayment } from "@/services/razorpay";

const Body = z.object({ razorpay_order_id: z.string().max(60), razorpay_payment_id: z.string().max(60), razorpay_signature: z.string().max(200) });

/**
 * The browser says it paid. We check the signature, then ask Razorpay directly,
 * and only a captured payment for the exact amount marks the order paid.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse("Request blocked.", 403);
  if (await limited("verify", 30, 600)) return refuse("Too many tries. Wait a few minutes.", 429);
  const parsed = Body.safeParse(await readJson(request));
  if (!parsed.success || !razorpayReady) return refuse("Payment details were incomplete.");
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parsed.data;
  if (!validPaymentSignature(orderId, paymentId, signature, env.razorpaySecret!)) return refuse("We could not verify that payment.", 400);
  try {
    const payment = await fetchPayment(paymentId);
    if (payment.order_id !== orderId || payment.currency !== "INR") return refuse("We could not verify that payment.", 400);
    // "authorized" becomes "captured" shortly after. The webhook finishes the job.
    if (payment.status !== "captured") return reply({ status: "processing" });
    const { result, orderId: confirmed } = await recordCapturedPayment(orderId, paymentId, payment.amount);
    if (confirmed) after(() => orderConfirmed(confirmed));
    if (result === "unknown" || result === "amount_mismatch") return refuse("We could not match that payment to an order.", 400);
    await clearCurrentCart();
    return reply({ status: "paid" });
  } catch (e) {
    console.error(e);
    return reply({ status: "processing" });
  }
}
