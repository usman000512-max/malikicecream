import { createHmac, timingSafeEqual } from "node:crypto";

const matches = (payload: string, secret: string, given: string) => {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};
export const validPaymentSignature = (orderId: string, paymentId: string, signature: string, secret: string) =>
  matches(`${orderId}|${paymentId}`, secret, signature);
export const validWebhookSignature = (rawBody: string, signature: string, secret: string) =>
  matches(rawBody, secret, signature);
