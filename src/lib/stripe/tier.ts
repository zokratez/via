import type Stripe from "stripe";

export type ProfileTier = "free" | "pro" | "trialing" | "past_due_grace";

/**
 * Map a Stripe subscription status to the corresponding DB tier.
 *
 *   trialing                                    → 'trialing'
 *   active                                      → 'pro'
 *   past_due                                    → 'past_due_grace'
 *   unpaid | canceled | incomplete |
 *   incomplete_expired | paused                 → 'free'
 *
 * The DB CHECK constraint added in 0004_subscription_tier_extended.sql
 * enforces this set at write time.
 */
export function tierFromSubscriptionStatus(
  status: Stripe.Subscription.Status,
): ProfileTier {
  switch (status) {
    case "trialing":
      return "trialing";
    case "active":
      return "pro";
    case "past_due":
      return "past_due_grace";
    default:
      return "free";
  }
}
