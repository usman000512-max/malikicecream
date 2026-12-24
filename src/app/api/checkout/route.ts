import { after } from "next/server";
import { readJson, refuse, reply, sameOrigin } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { limited } from "@/lib/rate-limit";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { refreshStock } from "@/services/cache";
import { orderConfirmed } from "@/services/email";
import { cancelOrder, housekeeping, OrderError, placeOrder } from "@/services/orders";
import { ensureRazorpayOrder } from "@/services/razorpay";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse("Request blocked.", 403);
  if (await limited("checkout", 20, 600)) return refuse("Too many tries. Wait a few minutes.", 429);
  const parsed = checkoutSchema.safeParse(await readJson(request));
  if (!parsed.success) return reply({ message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) }, 422);
  try {
    const order = await placeOrder(parsed.data, await getUser());
    const next = `/order-success?order=${order.number}&key=${order.access_token}`;
    await refreshStock(order.id);
    after(async () => { if (order.payment_method === "cod") await orderConfirmed(order.id); if (Math.random() < 0.05) await housekeeping(); });
    if (order.payment_method === "cod") return reply({ next });
    try {
      const razorpayOrderId = await ensureRazorpayOrder(order);
      return reply({ next, payment: { key: env.razorpayKeyId, orderId: razorpayOrderId, amount: order.total, number: order.number, name: order.name, email: order.email, phone: order.phone } });
    } catch (e) {
      console.error(e);
      await cancelOrder(order.id, "The payment provider could not be reached", ["pending_payment"]);
      await refreshStock(order.id);
      return refuse("We could not reach the payment provider. Nothing was charged. Try again, or choose another way to pay.", 502);
    }
  } catch (e) {
    if (e instanceof OrderError) return refuse(e.message, 409, e.field);
    throw e;
  }
}
