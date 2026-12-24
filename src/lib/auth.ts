import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { json, one, query } from "./db";
import { env, secureCookies, usesSupabase } from "./env";
import { can, type Permission, type Role } from "./permissions";
import { supabaseServer } from "./supabase";

/**
 * Two backends behind one set of functions. Supabase Auth when it is configured,
 * otherwise a small local version (scrypt hashes, hashed session tokens) so
 * accounts work on your own computer without signing up for anything.
 */
export type User = { id: string; email: string; full_name: string; phone: string | null; role: Role | null };
export type AuthResult = { ok: true; needsConfirmation?: boolean } | { ok: false; message: string };

const SESSION = "malik_session";
const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const derive = promisify(scrypt) as (p: string, s: string, n: number) => Promise<Buffer>;
const hashPassword = async (p: string) => { const salt = randomBytes(16).toString("hex"); return `${salt}:${(await derive(p, salt, 64)).toString("hex")}`; };
const checkPassword = async (p: string, stored: string) => {
  const [salt, key] = stored.split(":");
  return timingSafeEqual(Buffer.from(key, "hex"), await derive(p, salt, 64));
};

async function startLocalSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query("delete from auth.local_sessions where expires_at < now()");
  await query("insert into auth.local_sessions values ($1, $2, now() + interval '30 days')", [hash(token), userId]);
  (await cookies()).set(SESSION, token, { httpOnly: true, sameSite: "lax", secure: secureCookies, path: "/", maxAge: 30 * 86400 });
}

async function sessionUserId(): Promise<string | null> {
  if (usesSupabase) {
    const { data } = await (await supabaseServer()).auth.getUser();
    // An address nobody has confirmed proves nothing about who is signed in.
    return data.user?.email_confirmed_at ? data.user.id : null;
  }
  const token = (await cookies()).get(SESSION)?.value;
  if (!token) return null;
  const row = await one<{ user_id: string }>("select user_id from auth.local_sessions where token_hash = $1 and expires_at > now()", [hash(token)]);
  return row?.user_id ?? null;
}

export const getUser = cache(async (): Promise<User | null> => {
  const id = await sessionUserId();
  if (!id) return null;
  const user = await one<User>(
    `select p.id, p.email, p.full_name, p.phone, a.role from profiles p left join admin_roles a on a.user_id = p.id where p.id = $1`, [id]);
  if (user && !user.role && env.ownerEmail && user.email === env.ownerEmail) {
    // First run only: the configured owner email gets the owner role if nobody has it.
    const made = await one("insert into admin_roles (user_id, role) select $1, 'owner' where not exists (select 1 from admin_roles where role = 'owner') on conflict do nothing returning role", [id]);
    if (made) user.role = "owner";
  }
  return user ?? null;
});

export async function requireUser(next: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}
/** Every admin page and action calls this on the server. Outsiders get a plain 404. */
export async function requireAdmin(permission: Permission) {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.role) notFound();
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user as User & { role: Role };
}

export async function register(input: { email: string; password: string; full_name: string; phone: string }): Promise<AuthResult> {
  if (await one("select 1 from profiles where phone = $1", [input.phone]))
    return { ok: false, message: "That phone number is already on an account. Sign in, or use another number." };
  const meta = { full_name: input.full_name, phone: input.phone };
  if (usesSupabase) {
    const { data, error } = await (await supabaseServer()).auth.signUp({
      email: input.email, password: input.password, options: { data: meta, emailRedirectTo: `${env.siteUrl}/auth/callback` },
    });
    if (error) return { ok: false, message: error.code === "user_already_exists" ? "That email already has an account. Sign in instead." : error.message };
    return { ok: true, needsConfirmation: !data.session };
  }
  const created = await one<{ id: string }>(
    "insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, $3::text::jsonb) on conflict (email) do nothing returning id",
    [input.email, await hashPassword(input.password), json(meta)]);
  if (!created) return { ok: false, message: "That email already has an account. Sign in instead." };
  await startLocalSession(created.id);
  return { ok: true };
}

export async function signIn(identifier: string, password: string): Promise<AuthResult> {
  const wrong = { ok: false as const, message: "That email or phone and password do not match." };
  let email = identifier.trim().toLowerCase();
  if (!email.includes("@")) {
    const digits = email.replace(/\D/g, "").slice(-10);
    email = (await one<{ email: string }>("select email from profiles where phone = $1", [digits]))?.email ?? "";
  }
  if (usesSupabase) {
    if (!email) return wrong;
    const { error } = await (await supabaseServer()).auth.signInWithPassword({ email, password });
    if (error) return error.code === "email_not_confirmed" ? { ok: false, message: "Open the confirmation link we emailed you, then sign in." } : wrong;
    return { ok: true };
  }
  const user = await one<{ id: string; encrypted_password: string }>("select id, encrypted_password from auth.users where email = $1", [email]);
  // Hash even when there is no account, so timing does not reveal which emails exist.
  if (!user) { await hashPassword(password); return wrong; }
  if (!(await checkPassword(password, user.encrypted_password))) return wrong;
  await startLocalSession(user.id);
  return { ok: true };
}

export async function signOut() {
  if (usesSupabase) { await (await supabaseServer()).auth.signOut(); return; }
  const store = await cookies();
  const token = store.get(SESSION)?.value;
  if (token) await query("delete from auth.local_sessions where token_hash = $1", [hash(token)]);
  store.delete(SESSION);
}

export async function sendReset(email: string) {
  if (usesSupabase) {
    await (await supabaseServer()).auth.resetPasswordForEmail(email, { redirectTo: `${env.siteUrl}/auth/callback?next=/reset-password` });
    return;
  }
  const user = await one<{ id: string }>("select id from auth.users where email = $1", [email]);
  if (!user) return;
  const token = randomBytes(32).toString("hex");
  await query("insert into auth.local_resets values ($1, $2, now() + interval '30 minutes')", [hash(token), user.id]);
  // No email service in local mode, so the link is printed for the developer.
  console.log(`\nPassword reset link for ${email}:\n${env.siteUrl}/reset-password?token=${token}\n`);
}

export async function setNewPassword(password: string, token?: string): Promise<AuthResult> {
  if (usesSupabase) {
    const { error } = await (await supabaseServer()).auth.updateUser({ password });
    return error ? { ok: false, message: "This link has expired. Ask for a new one." } : { ok: true };
  }
  const row = await one<{ user_id: string }>("delete from auth.local_resets where token_hash = $1 and expires_at > now() returning user_id", [hash(token ?? "")]);
  if (!row) return { ok: false, message: "This link has expired. Ask for a new one." };
  await query("update auth.users set encrypted_password = $2 where id = $1", [row.user_id, await hashPassword(password)]);
  await query("delete from auth.local_sessions where user_id = $1", [row.user_id]);
  await startLocalSession(row.user_id);
  return { ok: true };
}

/** Changing a password or closing an account asks for the current password again. */
export async function confirmPassword(email: string, password: string) {
  if (usesSupabase) {
    const { createClient } = await import("@supabase/supabase-js");
    const { error } = await createClient(env.supabaseUrl!, env.supabaseKey!, { auth: { persistSession: false } }).auth.signInWithPassword({ email, password });
    return !error;
  }
  const user = await one<{ encrypted_password: string }>("select encrypted_password from auth.users where email = $1", [email]);
  return Boolean(user && (await checkPassword(password, user.encrypted_password)));
}
export async function changePassword(user: User, password: string) {
  if (usesSupabase) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.updateUser({ password });
    if (!error) await supabase.auth.signOut({ scope: "others" });
    return !error;
  }
  await query("update auth.users set encrypted_password = $2 where id = $1", [user.id, await hashPassword(password)]);
  await query("delete from auth.local_sessions where user_id = $1", [user.id]);
  await startLocalSession(user.id);
  return true;
}
/** Removes the account, addresses, cart, wishlist and reviews. Orders stay for the books, without the link to the person's account. */
export async function deleteAccount(user: User) {
  if (usesSupabase) {
    const { supabaseAdmin } = await import("./supabase");
    const { error } = await supabaseAdmin().auth.admin.deleteUser(user.id);
    if (error) return false;
    await (await supabaseServer()).auth.signOut();
    return true;
  }
  await query("delete from auth.users where id = $1", [user.id]);
  (await cookies()).delete(SESSION);
  return true;
}
