import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { validPaymentSignature, validWebhookSignature } from "../../src/lib/signature";
import { safeNext } from "../../src/lib/safe-next";

test("payment signatures must match exactly", () => {
  const good = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
  assert.equal(validPaymentSignature("order_1", "pay_1", good, "secret"), true);
  assert.equal(validPaymentSignature("order_2", "pay_1", good, "secret"), false);
  assert.equal(validPaymentSignature("order_1", "pay_1", "", "secret"), false);
  assert.equal(validWebhookSignature("{}", good, "secret"), false);
});
test("sign-in only redirects inside the site", () => {
  for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)", "", "/\t/evil.test", "/\n/evil.test", "/a\\b"]) assert.equal(safeNext(bad), "/account");
  assert.equal(safeNext("/checkout"), "/checkout");
});
test("row level security: visitors see products, customers see only their own orders, nobody writes", async () => {
  const db = new PGlite();
  for (const f of ["local/bootstrap.sql", "migrations/20261224000001_schema.sql", "migrations/20261224000002_row_level_security.sql", "seed/seed.sql"]) await db.exec(fs.readFileSync(`supabase/${f}`, "utf8"));
  const user = async (email: string) => (await db.query<{ id: string }>("insert into auth.users (email, encrypted_password) values ($1, 'x') returning id", [email])).rows[0].id;
  const a = await user("a@example.com"), b = await user("b@example.com");
  await db.query(`insert into orders (number, user_id, name, email, phone, fulfilment, status, payment_method, payment_status, subtotal, total) values ('MIC-A', $1, 'A', 'a@example.com', '9000000001', 'pickup', 'placed', 'cod', 'cod_due', 100, 100)`, [a]);
  const as = async (role: string, id: string, sql: string) => { await db.exec(`set role ${role}; set request.jwt.claim.sub = '${id}'`); try { return (await db.query(sql)).rows.length; } finally { await db.exec("reset role; reset request.jwt.claim.sub"); } };
  assert.equal(await as("anon", "", "select id from products"), 14);
  assert.equal(await as("authenticated", a, "select number from orders"), 1);
  assert.equal(await as("authenticated", b, "select number from orders"), 0);
  assert.equal(await as("authenticated", b, "select id from profiles"), 1);
  for (const sql of ["select id from orders", "select code from coupons", "select user_id from admin_roles", "select value from site_settings", "select id from payments"]) await assert.rejects(as("anon", "", sql), /permission denied/);
  for (const sql of ["select access_token from orders", `insert into admin_roles values ('${b}', 'owner')`, "update products set name = 'x'", "delete from orders", "update inventory set quantity = 0"]) await assert.rejects(as("authenticated", b, sql), /permission denied/);
  const open = await db.query("select tablename from pg_tables where schemaname = 'public' and not rowsecurity");
  assert.equal(open.rows.length, 0);
  await db.close();
});
