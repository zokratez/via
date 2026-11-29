// Subscription tier invariants (Stripe webhook fixes 53ba1a0, 3f82c66).
import test from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { ACTIVE_TIERS, isActiveSubscriber } from "../src/lib/subscription.ts";
import { tierFromSubscriptionStatus } from "../src/lib/stripe/tier.ts";

const STRIPE_STATUSES = [
  "incomplete",
  "incomplete_expired",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "paused",
] as const;
const DB_TIERS = ["free", "pro", "trialing", "past_due_grace"];

test("tierFromSubscriptionStatus is total and only returns DB-legal tiers (exhaustive)", () => {
  for (const s of STRIPE_STATUSES) {
    assert.ok(DB_TIERS.includes(tierFromSubscriptionStatus(s)), s);
  }
});

test("paid access after a webhook == Stripe status is active, trialing or past_due (exhaustive)", () => {
  for (const s of STRIPE_STATUSES) {
    const paid = isActiveSubscriber(tierFromSubscriptionStatus(s));
    assert.equal(paid, s === "active" || s === "trialing" || s === "past_due", s);
  }
});

test("isActiveSubscriber is true exactly for ACTIVE_TIERS, for any string", () => {
  fc.assert(
    fc.property(
      fc.oneof(fc.string(), fc.constantFrom(...DB_TIERS, "PRO", " pro", "pro ", ""), fc.constant(null), fc.constant(undefined)),
      (tier) => {
        const expected = typeof tier === "string" && (ACTIVE_TIERS as readonly string[]).includes(tier);
        assert.equal(isActiveSubscriber(tier), expected);
      },
    ),
    { numRuns: 10000, seed: 3 },
  );
});
