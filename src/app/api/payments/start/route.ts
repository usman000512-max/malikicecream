import { readJson, refuse, reply, sameOrigin } from "@/lib/api";
import { env, razorpayReady } from "@/lib/env";
import { limited } from "@/lib/rate-limit";
import { getOrderByToken } from "@/services/orders";
import { ensureRazorpayOrder } from "@/services/razorpay";

/** Pay again for an order whose first payment did not go through. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse("Request blocked.", 403);
  if (await limited("pay", 20, 600)) return refuse("Too many tries. Wait a few minutes.", 429);
  const b = await readJson(request);
  const order = await getOrderByToken(String(b.order ?? ""), String(b.key ?? ""));
  if (!order || order.status !== "pending_payment" || !razorpayReady) return refuse("This order can no longer be paid online.", 409);
  try {
    return reply({ payment: { key: env.razorpayKeyId, orderId: await ensureRazorpayOrder(order), amount: order.total, number: order.number, name: order.name, email: order.email, phone: order.phone } });
  } catch (e) {
    console.error(e);
    return refuse("We could not reach the payment provider. Nothing was charged. Try again shortly.", 502);
  }
}
