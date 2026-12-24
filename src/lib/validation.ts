import { z } from "zod";

const text = (label: string, max = 120) => z.string().trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`);
export const phone = z.string().trim().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"));
export const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email address like name@example.com"));
export const password = z.string().min(8, "Use at least 8 characters").max(72, "Use 72 characters or fewer");
export const pincode = z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code");

export const addressSchema = z.object({
  label: z.string().trim().max(30).default("Home"),
  name: text("the name for delivery", 80), phone,
  line1: text("the house number and street"), line2: z.string().trim().max(120).default(""),
  city: text("the city", 60), state: text("the state", 60), pincode,
  is_default: z.coerce.boolean().default(false),
});
export const registerSchema = z.object({ full_name: text("your name", 80), phone, email, password });
export const contactSchema = z.object({
  name: text("your name", 80), email, phone: z.union([z.literal(""), phone]).default(""),
  subject: text("a subject"), message: z.string().trim().min(10, "Tell us a little more (10 characters or longer)").max(2000),
});
export const reviewSchema = z.object({
  rating: z.coerce.number({ error: "Choose a rating" }).int().min(1, "Choose a rating").max(5),
  body: z.string().trim().min(10, "Write at least 10 characters").max(1000),
});
export const checkoutSchema = z.object({
  name: text("your name", 80), email, phone,
  fulfilment: z.enum(["delivery", "pickup"]),
  line1: z.string().trim().max(120).default(""), line2: z.string().trim().max(120).default(""),
  city: z.string().trim().max(60).default(""), state: z.string().trim().max(60).default(""),
  pincode: z.string().trim().max(6).default(""),
  store_id: z.string().default(""), slot: z.string().default(""),
  payment_method: z.enum(["razorpay", "cod"], { error: "Choose how to pay" }),
  notes: z.string().trim().max(300, "Keep notes under 300 characters").default(""),
  save_address: z.boolean().default(false),
}).superRefine((v, ctx) => {
  const need = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (v.fulfilment === "delivery") {
    if (!v.line1) need("line1", "Enter the house number and street");
    if (!v.city) need("city", "Enter the city");
    if (!v.state) need("state", "Enter the state");
    if (!/^[1-9]\d{5}$/.test(v.pincode)) need("pincode", "Enter a 6-digit PIN code");
  } else if (!v.store_id) need("store_id", "Choose a store");
});
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };
export const fieldErrors = (error: z.ZodError) => {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
};
/** Everything typed except passwords, so a rejected form comes back filled in. */
export const keepValues = (form: FormData) =>
  Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.includes("password"))) as Record<string, string>;
