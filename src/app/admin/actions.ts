"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { after } from "next/server";
import { requireAdmin, type User } from "@/lib/auth";
import { json, one, query, tx } from "@/lib/db";
import { slugify } from "@/lib/format";
import { ROLES } from "@/lib/permissions";
import { POLICY_PAGES } from "@/lib/default-pages";
import { RESOURCES, type Resource, type ResourceKey } from "@/lib/resources";
import { saveImage } from "@/lib/uploads";
import type { FormState } from "@/lib/validation";
import { refreshSite, refreshStock } from "@/services/cache";
import { orderConfirmed, orderMoved } from "@/services/email";
import { advanceOrder, recordCapturedPayment } from "@/services/orders";
import { fetchOrderPayments } from "@/services/razorpay";
import { razorpayReady } from "@/lib/env";
import { getSettings, saveSetting, type Settings } from "@/services/settings";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const flag = (f: FormData, k: string) => f.get(k) === "1";
const refresh = refreshSite;
/** A plain record of who did what, shown to owners in Settings. */
const log = (user: User, action: string, detail = "") => query("insert into admin_log (user_id, who, action, detail) values ($1, $2, $3, $4)", [user.id, user.full_name || user.email, action, detail.slice(0, 200)]);
const problem = (e: unknown): string => {
  const code = (e as { code?: string }).code;
  if (code === "23505") return "Something with that web address, code or SKU already exists. Use another.";
  if (code === "23514") return "Some values do not fit together. Check amounts, dates and quantities.";
  if (e instanceof Error && !code) return e.message;
  console.error(e);
  return "That could not be saved. Try again.";
};
const paise = (v: string) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n < 1e7 ? Math.round(n * 100) : NaN; };

export async function saveRecord(_: FormState, form: FormData): Promise<FormState> {
  const key = str(form, "_resource") as ResourceKey;
  if (!Object.hasOwn(RESOURCES, key)) return { message: "Unknown record." };
  const r: Resource = RESOURCES[key];
  const me = await requireAdmin(r.permission);
  const errors: Record<string, string> = {}, data: Record<string, unknown> = {};
  try {
    for (const f of r.fields) {
      let v: unknown = str(form, f.name);
      if (f.type === "bool") v = flag(form, f.name);
      else if (f.type === "image") {
        const file = form.get(f.name);
        if (!(file instanceof File) || !file.size) continue; // keep the current picture
        v = await saveImage(file);
      } else if (f.type === "slug") v = slugify(String(v) || str(form, f.from!));
      else if (v === "") {
        if (f.required) errors[f.name] = `Enter ${f.label.toLowerCase()}`;
        v = f.nullable || f.type === "date" ? null : f.type === "number" || f.type === "money" ? 0 : "";
      } else if (f.type === "number") { v = Number(v); if (!Number.isInteger(v) || (v as number) < (f.min ?? 0) || (v as number) > 1_000_000) errors[f.name] = `Enter a whole number, ${f.min ?? 0} or more`; }
      else if (f.type === "money") { v = paise(String(v)); if (Number.isNaN(v)) errors[f.name] = "Enter an amount in rupees"; }
      else if (f.type === "select" && !f.options!.some(([o]) => o === v)) errors[f.name] = "Choose one";
      else if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(String(v))) errors[f.name] = "Choose a date";
      else if (f.type === "date") v = `${v}T${f.name === "expires_at" ? "23:59:59" : "00:00:00"}+05:30`;
      else if (f.upper) { v = String(v).toUpperCase().replace(/\s/g, ""); if (!/^[A-Z0-9-]{3,30}$/.test(String(v))) errors[f.name] = "Use 3 to 30 letters and numbers"; }
      data[f.name] = v;
    }
    if (key === "coupons") {
      if (data.kind === "fixed") data.value = Number(data.value) * 100;
      if (data.kind === "percent" && !(Number(data.value) >= 1 && Number(data.value) <= 100)) errors.value = "Enter 1 to 100";
      if (data.kind === "fixed" && !Number(data.value)) errors.value = "Enter an amount";
      if (data.kind === "bundle") { if (!data.buy_qty) errors.buy_qty = "Enter 1 or more"; if (!data.free_qty) errors.free_qty = "Enter 1 or more"; }
    }
    if (key === "posts" && data.status === "published" && !data.published_at) data.published_at = new Date().toISOString();
    if (key === "stores" && data.map_url && !/^https:\/\//.test(String(data.map_url))) errors.map_url = "Paste a link that starts with https://";
    if (Object.keys(errors).length) return { errors, message: "Check the highlighted fields.", values: values(form) };
    // Column names come from the fixed list above, never from the request.
    const cols = Object.keys(data), id = str(form, "id");
    if (id) await query(`update ${r.table} set ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")} where id::text = $1`, [id, ...Object.values(data)]);
    else await query(`insert into ${r.table} (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")})`, Object.values(data));
  } catch (e) { return { message: problem(e), values: values(form) }; }
  await log(me, `${str(form, "id") ? "Edited" : "Added"} ${r.one}`, String(data.name ?? data.title ?? data.label ?? data.question ?? ""));
  refresh();
  return { ok: true, message: "Saved." };
}
const values = (form: FormData) => Object.fromEntries([...form].filter(([, v]) => typeof v === "string")) as Record<string, string>;

export async function deleteRecord(form: FormData) {
  const key = str(form, "_resource") as ResourceKey;
  if (!Object.hasOwn(RESOURCES, key)) return;
  const me = await requireAdmin(RESOURCES[key].permission);
  await log(me, `Deleted ${RESOURCES[key].one}`, str(form, "id"));
  await query(`delete from ${RESOURCES[key].table} where id::text = $1`, [str(form, "id")]);
  refresh();
}

const Variant = z.object({ id: z.uuid().nullable(), name: z.string().trim().min(1, "Every size needs a name").max(60), price: z.coerce.number().positive("Every size needs a price above ₹0").max(100000),
  sku: z.string().trim().max(60), stock: z.coerce.number().int().min(0, "Stock cannot be negative").max(1_000_000), was: z.coerce.number().int().min(0), low: z.coerce.number().int().min(0).max(100000) });
const Images = z.array(z.object({ url: z.string().max(500).regex(/^(\/|https:\/\/)/), alt: z.string().trim().max(200) })).max(12);

/** The size and photo lists travel as JSON. Anything unreadable counts as empty and fails validation. */
const list = (v: string): unknown => { try { return JSON.parse(v || "[]"); } catch { return null; } };

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin("catalogue");
  const id = str(form, "id"), name = str(form, "name"), errors: Record<string, string> = {};
  if (!name) errors.name = "Enter a name";
  const variants = z.array(Variant).min(1, "Add at least one size").max(20).safeParse(list(str(form, "variants")));
  if (!variants.success) errors.variants = variants.error.issues[0].message;
  const images = Images.safeParse(list(str(form, "images")));
  if (!images.success) errors.images = "Check the photo list";
  const status = ["draft", "active", "archived"].includes(str(form, "status")) ? str(form, "status") : "draft";
  if (Object.keys(errors).length) return { errors, message: "Check the highlighted fields.", values: values(form) };
  const nutrition = Object.fromEntries(str(form, "nutrition").split("\n").map((l) => l.split(":")).filter((p) => p.length > 1 && p[0].trim()).map(([k, ...v]) => [k.trim(), v.join(":").trim()]));
  let saved = id;
  try {
    const uploads = await Promise.all((form.getAll("files") as File[]).filter((f) => f instanceof File && f.size).slice(0, 8).map(async (f) => ({ url: await saveImage(f), alt: name })));
    saved = await tx(async (q) => {
      const cols = { name, slug: slugify(str(form, "slug") || name), short_description: str(form, "short_description"), description: str(form, "description"), seo_title: str(form, "seo_title").slice(0, 120), seo_description: str(form, "seo_description").slice(0, 300), flavour_id: str(form, "flavour_id") || null,
        ingredients: str(form, "ingredients") || null, allergens: str(form, "allergens") || null, storage: str(form, "storage") || null, status,
        is_featured: flag(form, "is_featured"), is_bestseller: flag(form, "is_bestseller"), counts_for_combo: flag(form, "counts_for_combo"), is_placeholder: flag(form, "is_placeholder"), sort: Math.max(0, Math.trunc(Number(str(form, "sort"))) || 0) };
      const k = Object.keys(cols), v = Object.values(cols), nut = Object.keys(nutrition).length ? json(nutrition) : null;
      const [p] = id
        ? await q<{ id: string }>(`update products set ${k.map((c, i) => `${c} = $${i + 3}`).join(", ")}, nutrition = $2::text::jsonb, updated_at = now() where id::text = $1 returning id`, [id, nut, ...v])
        : await q<{ id: string }>(`insert into products (nutrition, ${k.join(", ")}) values ($1::text::jsonb, ${k.map((_, i) => `$${i + 2}`).join(", ")}) returning id`, [nut, ...v]);
      if (!p) throw new Error("That product no longer exists.");
      await q("delete from product_categories where product_id = $1", [p.id]);
      for (const c of form.getAll("categories")) await q("insert into product_categories (product_id, category_id) select $1, id from categories where id::text = $2", [p.id, String(c)]);
      await q("delete from product_images where product_id = $1", [p.id]);
      for (const [i, im] of [...images.data!, ...uploads].entries()) await q("insert into product_images (product_id, url, alt, sort) values ($1,$2,$3,$4)", [p.id, im.url, im.alt, i]);
      const keep: string[] = [];
      for (const [i, x] of variants.data!.entries()) {
        const args = [x.name, Math.round(x.price * 100), x.sku || null, i];
        const [row] = x.id ? await q<{ id: string }>("update product_variants set name=$3, price=$4, sku=$5, sort=$6 where id=$1 and product_id=$2 returning id", [x.id, p.id, ...args])
          : await q<{ id: string }>("insert into product_variants (product_id, name, price, sku, sort) values ($1,$2,$3,$4,$5) returning id", [p.id, ...args]);
        if (!row) continue;
        keep.push(row.id);
        // Apply the change rather than the number, so a sale made while editing is not undone.
        await q(`insert into inventory (variant_id, quantity, low_stock_at) values ($1, $2, $3) on conflict (variant_id) do update set quantity = greatest(0, inventory.quantity + $4::int), low_stock_at = excluded.low_stock_at, updated_at = now()`, [row.id, x.stock, x.low, x.stock - x.was]);
      }
      await q("delete from product_variants where product_id = $1 and id::text not in (select jsonb_array_elements_text($2::text::jsonb))", [p.id, json(keep)]);
      if (!id) await q("insert into store_products (store_id, product_id) select id, $1 from stores", [p.id]);
      return p.id;
    });
  } catch (e) { return { message: problem(e), values: values(form) }; }
  await log(me, id ? "Edited product" : "Added product", name);
  refresh();
  if (!id) redirect(`/admin/products/${saved}?created=1`);
  return { ok: true, message: "Saved." };
}
export async function deleteProduct(form: FormData) {
  const me = await requireAdmin("catalogue");
  await log(me, "Deleted product", (await one<{ name: string }>("select name from products where id::text = $1", [str(form, "id")]))?.name);
  await query("delete from products where id::text = $1", [str(form, "id")]); // past orders keep their own copy of the name and price
  refresh(); redirect("/admin/products");
}
export async function saveStock(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("catalogue");
  const now = Number(str(form, "quantity")), was = Number(str(form, "was")), low = Number(str(form, "low"));
  if (![now, was, low].every((n) => Number.isInteger(n) && n >= 0 && n <= 1_000_000)) return { message: "Enter whole numbers, 0 or more." };
  await query("update inventory set quantity = greatest(0, quantity + $2::int), low_stock_at = $3, updated_at = now() where variant_id::text = $1", [str(form, "id"), now - was, low]);
  refresh();
  return { ok: true, message: "Saved" };
}

export async function changeOrder(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin("orders");
  const id = str(form, "id"), to = str(form, "to");
  const done = await advanceOrder(id, to, str(form, "note").slice(0, 300));
  if (done) {
    await log(me, `Order moved to ${to}`, (await one<{ number: string }>("select number from orders where id = $1", [id]))?.number);
    if (to === "cancelled") await refreshStock(id);
    after(() => orderMoved(id));
  }
  revalidatePath("/admin", "layout");
  return done ? { ok: true, message: "Order updated." } : { message: "The order has moved on since you opened it. Reload to see where it is." };
}
/** For refunds made in the Razorpay dashboard or in cash. It records the refund, it does not send money. */
export async function markRefunded(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin("orders");
  const row = await one<{ number: string }>("update orders set payment_status = 'refunded', updated_at = now() where id::text = $1 and payment_status = 'refund_due' returning number", [str(form, "id")]);
  if (row) await log(me, "Marked as refunded", row.number);
  revalidatePath("/admin", "layout");
  return row ? { ok: true, message: "Marked as refunded." } : { message: "This order has no refund due." };
}
/** Asks Razorpay what happened to an order's payment, for when a webhook went missing. */
export async function checkPayment(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("orders");
  const p = await one<{ provider_order_id: string }>("select provider_order_id from payments where order_id::text = $1 and provider_order_id is not null", [str(form, "id")]);
  if (!p || !razorpayReady) return { message: "This order has no Razorpay payment to check." };
  try {
    const attempts = await fetchOrderPayments(p.provider_order_id);
    const paid = attempts.find((a) => a.status === "captured" && a.order_id === p.provider_order_id && a.currency === "INR");
    if (!paid) return { ok: true, message: attempts.length ? `Razorpay shows ${attempts.length} attempt${attempts.length === 1 ? "" : "s"}, none completed.` : "Razorpay has no payment for this order." };
    const { result, orderId } = await recordCapturedPayment(p.provider_order_id, paid.id, paid.amount);
    if (orderId) after(() => orderConfirmed(orderId));
    revalidatePath("/admin", "layout");
    return result === "amount_mismatch" ? { message: "Razorpay received a different amount. Check this payment in the Razorpay dashboard." } : { ok: true, message: result === "already" ? "Razorpay confirms this payment." : "Payment found and recorded." };
  } catch (e) { console.error(e); return { message: "Razorpay could not be reached. Try again shortly." }; }
}
export async function moderateReview(form: FormData) {
  await requireAdmin("reviews");
  const to = str(form, "to");
  if (to === "delete") await query("delete from reviews where id::text = $1", [str(form, "id")]);
  else if (["approved", "rejected"].includes(to)) await query("update reviews set status = $2 where id::text = $1", [str(form, "id"), to]);
  refresh();
}
export async function handleMessage(form: FormData) {
  await requireAdmin("content");
  await query("update contact_messages set is_handled = not is_handled where id::text = $1", [str(form, "id")]);
  revalidatePath("/admin/content");
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const section = str(form, "section");
  const me = await requireAdmin(["hero", "announcement", "about", "pages"].includes(section) ? "content" : "settings");
  const s = await getSettings();
  const t = <T extends object>(base: T, keys: (keyof T)[]) => ({ ...base, ...Object.fromEntries(keys.map((k) => [k, str(form, String(k)).slice(0, 5000)])) }) as T;
  const link = (v: string) => !v || /^https:\/\//.test(v);
  try {
    if (section === "brand") {
      const v: Settings["brand"] = { ...t(s.brand, ["name", "tagline", "email", "phone", "address", "instagram", "facebook", "youtube"]), preview_mode: flag(form, "preview_mode") };
      const errors = Object.fromEntries((["instagram", "facebook", "youtube"] as const).filter((k) => !link(v[k])).map((k) => [k, "Paste a link that starts with https://"]));
      if (!v.name) errors.name = "Enter the brand name";
      if (Object.keys(errors).length) return { errors, values: values(form), message: "Check the highlighted fields." };
      await saveSetting("brand", v);
    } else if (section === "announcement") {
      const v = { ...t(s.announcement, ["text", "link"]), enabled: flag(form, "enabled") };
      if (v.link && !/^(\/(?!\/)|https:\/\/)/.test(v.link)) return { errors: { link: "Start with / for a page here, or https://" }, values: values(form) };
      await saveSetting("announcement", v);
    } else if (section === "hero") {
      const file = form.get("image"); const v = { ...t(s.hero, ["line1", "line2", "line3", "copy"]), image: s.hero.image };
      if (file instanceof File && file.size) v.image = await saveImage(file);
      await saveSetting("hero", v);
    } else if (section === "about") {
      const timeline = str(form, "timeline").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0] && p[1]).map(([when, title, text = ""]) => ({ when, title, text }));
      await saveSetting("about", { ...t(s.about, ["intro", "story", "philosophy", "quality", "freshness"]), timeline, is_sample: flag(form, "is_sample") });
    } else if (section === "pages") {
      const slug = str(form, "slug"); if (!Object.hasOwn(POLICY_PAGES, slug)) return { message: "Unknown page." };
      await saveSetting("pages", { ...s.pages, [slug]: str(form, "body").slice(0, 50000) });
    } else if (section === "delivery") {
      const days = Number(str(form, "days_ahead")); if (!Number.isInteger(days) || days < 1 || days > 14) return { errors: { days_ahead: "Enter 1 to 14" }, values: values(form) };
      await saveSetting("delivery", { delivery_enabled: flag(form, "delivery_enabled"), pickup_enabled: flag(form, "pickup_enabled"), slots_enabled: flag(form, "slots_enabled"), days_ahead: days });
    } else if (section === "payments") await saveSetting("payments", { cod_enabled: flag(form, "cod_enabled"), online_enabled: flag(form, "online_enabled") });
    else if (section === "tax") {
      const rate = Number(str(form, "rate_percent")); if (!(rate >= 0 && rate <= 50)) return { errors: { rate_percent: "Enter 0 to 50" }, values: values(form) };
      await saveSetting("tax", { rate_percent: rate, label: str(form, "label") || "GST" });
    } else return { message: "Unknown section." };
  } catch (e) { return { message: problem(e), values: values(form) }; }
  await log(me, "Changed settings", section);
  refresh();
  return { ok: true, message: "Saved." };
}
export async function saveStoreProducts(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("settings");
  const store = str(form, "id");
  await tx(async (q) => {
    await q("delete from store_products where store_id::text = $1", [store]);
    for (const p of form.getAll("products")) await q("insert into store_products (store_id, product_id) select s.id, p.id from stores s, products p where s.id::text = $1 and p.id::text = $2", [store, String(p)]);
  });
  refresh();
  return { ok: true, message: "Saved." };
}
export async function saveRole(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin("roles");
  const email = str(form, "email").toLowerCase(), role = str(form, "role");
  const user = await one<{ id: string }>("select id from profiles where lower(email) = $1", [email]);
  if (!user) return { errors: { email: "No account uses that email. Ask them to register first." }, values: values(form) };
  if (user.id === me.id) return { errors: { email: "You cannot change your own role. Another owner can." }, values: values(form) };
  if (role === "none") await query("delete from admin_roles where user_id = $1", [user.id]);
  else if (Object.hasOwn(ROLES, role)) await query("insert into admin_roles (user_id, role) values ($1,$2) on conflict (user_id) do update set role = excluded.role", [user.id, role]);
  else return { message: "Choose a role." };
  await log(me, "Changed role", `${email}: ${role}`);
  revalidatePath("/admin/settings");
  return { ok: true, message: "Role updated." };
}
