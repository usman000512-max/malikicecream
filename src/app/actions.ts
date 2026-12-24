"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { changePassword, confirmPassword, deleteAccount, getUser, register, requireUser, sendReset, setNewPassword, signIn, signOut } from "@/lib/auth";
import { one, query, tx } from "@/lib/db";
import { limited } from "@/lib/rate-limit";
import { safeNext } from "@/lib/safe-next";
import { addressSchema, contactSchema, email, fieldErrors, keepValues, password, phone, registerSchema, reviewSchema, type FormState } from "@/lib/validation";
import { refreshStock } from "@/services/cache";
import { contactReceived, orderMoved } from "@/services/email";
import { mergeGuestLists, setCartItem } from "@/services/cart";
import { cancelOrder, getOrderById, trackOrder, type Order } from "@/services/orders";

const str = (f: FormData, k: string) => String(f.get(k) ?? "");
const reject = (form: FormData, error: Parameters<typeof fieldErrors>[0]): FormState => ({ errors: fieldErrors(error), message: "Check the highlighted fields.", values: keepValues(form) });
const fail = (form: FormData, message: string): FormState => ({ message, values: keepValues(form) });
const SLOW_DOWN = "Too many tries. Wait a few minutes and try again.";

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "identifier").trim();
  if (!id || !str(form, "password")) return { errors: { ...(!id && { identifier: "Enter your email or phone number" }), ...(!str(form, "password") && { password: "Enter your password" }) }, values: keepValues(form), message: "Check the highlighted fields." };
  if (await limited("login-ip", 20, 900) || await limited("login", 60, 900, id.toLowerCase().slice(0, 120))) return fail(form, SLOW_DOWN);
  const guestResult = await signIn(id, str(form, "password"));
  if (!guestResult.ok) return fail(form, guestResult.message);
  await afterSignIn(id);
  redirect(safeNext(str(form, "next")));
}
/** The new session cookie is not readable in this same request, so look the person up directly. */
async function afterSignIn(identifier: string) {
  const id = identifier.toLowerCase();
  const user = await one<{ id: string }>(id.includes("@") ? "select id from profiles where lower(email) = $1" : "select id from profiles where phone = $1", [id.includes("@") ? id : id.replace(/\D/g, "").slice(-10)]);
  if (user) await mergeGuestLists(user.id);
}
export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return reject(form, parsed.error);
  if (await limited("register", 10, 3600)) return fail(form, SLOW_DOWN);
  const r = await register(parsed.data);
  if (!r.ok) return fail(form, r.message);
  if (r.needsConfirmation) return { ok: true, message: `We sent a link to ${parsed.data.email}. Open it to finish creating your account.` };
  await afterSignIn(parsed.data.email);
  redirect(safeNext(str(form, "next")));
}
export async function logoutAction() { await signOut(); redirect("/"); }
export async function forgotAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(str(form, "email"));
  if (!parsed.success) return { errors: { email: parsed.error.issues[0].message }, values: keepValues(form) };
  if (!(await limited("forgot", 5, 900))) await sendReset(parsed.data);
  return { ok: true, message: "If that email has an account, a reset link is on its way. It works for a short time." };
}
export async function resetAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = password.safeParse(str(form, "password"));
  if (!parsed.success) return { errors: { password: parsed.error.issues[0].message } };
  if (await limited("reset", 10, 900)) return { message: SLOW_DOWN };
  const r = await setNewPassword(parsed.data, str(form, "token"));
  if (!r.ok) return { message: r.message };
  redirect("/account");
}

export async function contactAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return reject(form, parsed.error);
  if (str(form, "website")) return { ok: true, message: "Thanks. We have your message." }; // honeypot
  if (await limited("contact", 5, 3600)) return fail(form, SLOW_DOWN);
  const d = parsed.data;
  await query("insert into contact_messages (name, email, phone, subject, message) values ($1,$2,$3,$4,$5)", [d.name, d.email, d.phone, d.subject, d.message]);
  after(() => contactReceived(d));
  return { ok: true, message: "Thanks. We have your message and will reply by email." };
}
export async function newsletterAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(str(form, "email"));
  if (!parsed.success) return { errors: { email: parsed.error.issues[0].message }, values: keepValues(form) };
  if (await limited("newsletter", 10, 3600)) return fail(form, SLOW_DOWN);
  await query("insert into newsletter_subscribers (email) values ($1) on conflict do nothing", [parsed.data]);
  return { ok: true, message: "You are on the list." };
}

export async function saveAddressAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/addresses");
  const parsed = addressSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return reject(form, parsed.error);
  const a = parsed.data, id = str(form, "id");
  await tx(async (q) => {
    const [n] = await q<{ n: number }>("select count(*)::int as n from addresses where user_id = $1", [user.id]);
    const main = a.is_default || n.n === 0;
    if (main) await q("update addresses set is_default = false where user_id = $1", [user.id]);
    const v = [user.id, a.label || "Home", a.name, a.phone, a.line1, a.line2, a.city, a.state, a.pincode, main];
    if (id) await q("update addresses set label=$2,name=$3,phone=$4,line1=$5,line2=$6,city=$7,state=$8,pincode=$9,is_default=($10::boolean or is_default) where user_id=$1 and id::text=$11", [...v, id]);
    else await q("insert into addresses (user_id,label,name,phone,line1,line2,city,state,pincode,is_default) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)", v);
  });
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address saved." };
}
export async function deleteAddressAction(form: FormData) {
  const user = await requireUser("/account/addresses");
  await query("delete from addresses where id::text = $1 and user_id = $2", [str(form, "id"), user.id]);
  revalidatePath("/account/addresses");
}
export async function saveProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/settings");
  const parsed = registerSchema.pick({ full_name: true }).extend({ phone }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return reject(form, parsed.error);
  if (await one("select 1 from profiles where phone = $1 and id <> $2", [parsed.data.phone, user.id])) return { errors: { phone: "That number is on another account" }, values: keepValues(form) };
  await query("update profiles set full_name = $2, phone = $3 where id = $1", [user.id, parsed.data.full_name, parsed.data.phone]);
  revalidatePath("/account", "layout");
  return { ok: true, message: "Details saved." };
}

export async function reviewAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return fail(form, "Sign in to write a review.");
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return reject(form, parsed.error);
  if (await limited("review", 10, 3600, user.id)) return fail(form, SLOW_DOWN);
  const made = await one(
    `insert into reviews (product_id, user_id, name, rating, body, is_verified)
     select p.id, $2, $3, $4::int, $5, exists (select 1 from order_items i join orders o on o.id = i.order_id where i.product_id = p.id and o.user_id = $2 and o.status = 'delivered')
     from products p where p.id::text = $1 on conflict (product_id, user_id) do update set rating = excluded.rating, body = excluded.body, status = 'pending', created_at = now() returning id`,
    [str(form, "product_id"), user.id, user.full_name || "Customer", parsed.data.rating, parsed.data.body]);
  return made ? { ok: true, message: "Thanks. Your review appears once we have checked it." } : fail(form, "That product was not found.");
}

export type TrackState = FormState & { order?: Pick<Order, "number" | "status" | "fulfilment" | "payment_status" | "slot_label" | "slot_date" | "created_at" | "events" | "store_name"> & { items: { name: string; variant_name: string; quantity: number }[] } };
export async function trackAction(_: TrackState, form: FormData): Promise<TrackState> {
  const number = str(form, "number").trim().toUpperCase(), contact = str(form, "contact").trim();
  if (!number || !contact) return { errors: { ...(!number && { number: "Enter your order number" }), ...(!contact && { contact: "Enter the phone or email on the order" }) }, values: keepValues(form) };
  if (await limited("track", 12, 600) || await limited("track-order", 30, 3600, number.slice(0, 20))) return fail(form, SLOW_DOWN);
  const o = await trackOrder(number, contact);
  // One message for both cases, so nobody can check which order numbers exist.
  if (!o) return fail(form, "No order matches that number and contact. Check both and try again.");
  return { ok: true, values: keepValues(form), order: { number: o.number, status: o.status, fulfilment: o.fulfilment, payment_status: o.payment_status, slot_label: o.slot_label, slot_date: o.slot_date, created_at: o.created_at, store_name: o.store_name,
    events: o.events.map((e) => ({ status: e.status, created_at: e.created_at, note: "" })), items: o.items.map((i) => ({ name: i.name, variant_name: i.variant_name, quantity: i.quantity })) } };
}
export async function cancelOrderAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/orders");
  const order = await getOrderById(str(form, "id"));
  if (!order || order.user_id !== user.id) return { message: "That order was not found." };
  const done = await cancelOrder(order.id, "Cancelled by customer", ["pending_payment", "placed"]);
  if (done) { await refreshStock(order.id); after(() => orderMoved(order.id)); }
  revalidatePath("/account/orders");
  return done ? { ok: true, message: "Order cancelled." } : { message: "We have already started this order, so it cannot be cancelled here. Contact us instead." };
}
export async function reorderAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/orders");
  const order = await getOrderById(str(form, "id"));
  if (!order || order.user_id !== user.id) return { message: "That order was not found." };
  let added = 0;
  for (const i of order.items) if (i.variant_id && (await setCartItem(i.variant_id, i.quantity, "add")).ok) added++;
  if (!added) return { message: "Those items are sold out or no longer on sale." };
  redirect(`/cart?reordered=${added}of${order.items.length}`);
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/settings");
  const parsed = password.safeParse(str(form, "password"));
  if (!parsed.success) return { errors: { password: parsed.error.issues[0].message }, message: "Check the highlighted fields." };
  if (await limited("password", 8, 900, user.id)) return { message: SLOW_DOWN };
  if (!(await confirmPassword(user.email, str(form, "current")))) return { errors: { current: "That is not your current password" }, message: "Check the highlighted fields." };
  return (await changePassword(user, parsed.data)) ? { ok: true, message: "Password changed. Other devices have been signed out." } : { message: "The password could not be changed. Try a different one." };
}
export async function deleteAccountAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser("/account/settings");
  if (await limited("password", 8, 900, user.id)) return { message: SLOW_DOWN };
  if (!(await confirmPassword(user.email, str(form, "current")))) return { errors: { current: "That is not your current password" }, message: "Check the highlighted fields." };
  if (user.role === "owner" && !(await one("select 1 from admin_roles where role = 'owner' and user_id <> $1", [user.id]))) return { message: "You are the only owner. Make someone else an owner first." };
  if (await one("select 1 from orders where user_id = $1 and status in ('placed', 'preparing', 'ready', 'dispatched')", [user.id])) return { message: "You have an order on its way. Close your account once it has arrived." };
  if (!(await deleteAccount(user))) return { message: "Your account could not be closed. Contact us and we will do it." };
  redirect("/");
}
