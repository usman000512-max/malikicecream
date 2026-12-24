const whole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });

/** Paise to rupees for display. */
export const inr = (paise: number) => (paise % 100 === 0 ? whole : exact).format(paise / 100);

const zone = "Asia/Kolkata";
export const day = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: zone }).format(new Date(d));
export const dayTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: zone }).format(new Date(d));
/** YYYY-MM-DD in India, offset by whole days. */
export const isoDay = (offset = 0, from = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(from.getTime() + offset * 86_400_000));

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Payment pending", placed: "Order placed", preparing: "Preparing", ready: "Ready for pickup",
  dispatched: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled",
};
export const PAYMENT_LABEL: Record<string, string> = {
  pending: "Awaiting payment", paid: "Paid", failed: "Payment failed", cod_due: "Pay on delivery",
  refund_due: "Refund due", refunded: "Refunded", void: "Nothing to pay",
};
export const paymentLabel = (status: string, fulfilment?: string) =>
  status === "cod_due" && fulfilment === "pickup" ? "Pay at pickup" : PAYMENT_LABEL[status] ?? status;
export const statusLabel = (status: string, fulfilment?: string) =>
  status === "delivered" && fulfilment === "pickup" ? "Collected" : STATUS_LABEL[status] ?? status;
