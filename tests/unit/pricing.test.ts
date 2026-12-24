import test from "node:test";
import assert from "node:assert/strict";
import { deliveryFee, discountFor, nextStatuses, taxInside, type Coupon } from "../../src/lib/pricing";

const coupon = (c: Partial<Coupon>): Coupon => ({ id: "1", code: "X", title: "", kind: "percent", value: 10, buy_qty: 0, free_qty: 0, max_discount: null, min_subtotal: 0, auto_apply: false, ...c });
const cup = (unitPrice: number, quantity = 1) => ({ unitPrice, quantity, combo: true });
const bundle = coupon({ kind: "bundle", buy_qty: 2, free_qty: 1 });

test("2+1 makes the lowest-priced cup of three free", () => assert.equal(discountFor(bundle, [cup(10000), cup(12000), cup(18000)]), 10000));
test("2+1 needs three cups", () => assert.equal(discountFor(bundle, [cup(10000, 2)]), 0));
test("2+1 repeats for every three cups", () => assert.equal(discountFor(bundle, [cup(10000, 6)]), 20000));
test("2+1 ignores products outside the offer", () => assert.equal(discountFor(bundle, [cup(10000, 2), { unitPrice: 80000, quantity: 1, combo: false }]), 0));
test("percentage discounts respect the cap and minimum", () => {
  assert.equal(discountFor(coupon({ max_discount: 10000 }), [cup(200000)]), 10000);
  assert.equal(discountFor(coupon({ min_subtotal: 50000 }), [cup(49900)]), 0);
});
test("a discount never exceeds the subtotal", () => assert.equal(discountFor(coupon({ kind: "fixed", value: 50000 }), [cup(10000)]), 10000));
test("delivery is free at the threshold, not below it", () => {
  const zone = { fee: 5000, free_over: 50000, min_order: 0 };
  assert.equal(deliveryFee(zone, 50000), 0); assert.equal(deliveryFee(zone, 49999), 5000); assert.equal(deliveryFee({ ...zone, free_over: null }, 9e6), 5000);
});
test("tax is taken out of an inclusive price", () => { assert.equal(taxInside(10500, 5), 500); assert.equal(taxInside(10500, 0), 0); });
test("orders only move forward, along the right path", () => {
  assert.deepEqual(nextStatuses("preparing", "pickup"), ["ready", "cancelled"]); assert.deepEqual(nextStatuses("preparing", "delivery"), ["dispatched", "cancelled"]); assert.deepEqual(nextStatuses("delivered", "delivery"), []);
});
