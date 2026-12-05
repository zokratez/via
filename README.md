# Via

Spanish-first companion app for people using GLP-1 medications. It is a bilingual (Spanish and English) web app for logging doses, weight, sleep, water, and symptoms, plus a coach chat, a food scanner, a peptide calculator, and a short research journal.

Via does not replace a doctor. It is not a medical device and does not give medical advice.

## Stack

- Next.js (App Router) and TypeScript
- next-intl for `/es` and `/en` routes
- Supabase for auth and data
- Anthropic for the coach and article drafts
- Stripe for Via Pro subscriptions
- Resend for reminder email
- Sentry (optional) and Upstash Redis for rate limits
- PWA assets and a service worker

A preview is at [via-mauve.vercel.app](https://via-mauve.vercel.app).

## Status

Active development. Core logging, onboarding, coach, food scan, and billing routes are in the repo. Treat the Vercel preview as a work-in-progress, not a finished product.

## How to run

```bash
npm install
cp .env.example .env.local
# fill in the variable names listed below; do not commit values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Routes are locale-prefixed (`/es`, `/en`).

Apply the SQL migrations in `supabase/migrations/` to your Supabase project before signing in.

### Environment variables

Copy `.env.example`. Names only; never commit values.

- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_PRICE_ID_VIA_PRO`
- `STRIPE_PRICE_ID_VIA_PRO_ANNUAL`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `CRON_SECRET`

Optional:

- `SENTRY_DSN`
- `ADMIN_FALLBACK_EMAILS`
- `GITHUB_PAT` — used by the publish-drafts cron to write approved articles back to this repo
