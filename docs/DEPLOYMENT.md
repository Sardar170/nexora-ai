# NEXORA AI Deployment Guide

## 1. Provision infrastructure

- Node.js 20+ runtime
- PostgreSQL 14+ database
- Optional: OpenAI account, Google OAuth app, Stripe account, email provider, object storage, background worker platform

## 2. Configure environment

Copy `.env.example` and set production values:

```bash
cp .env.example .env
```

Required:

```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

Recommended:

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=https://your-domain.com/api/auth/google/callback
STRIPE_SECRET_KEY=
STRIPE_PRICE_PRO=
STRIPE_PRICE_BUSINESS=
RESEND_API_KEY=
```

## 3. Apply database schema

Option A — Drizzle push:

```bash
npx drizzle-kit push
```

Option B — SQL migration:

```bash
psql "$DATABASE_URL" -f drizzle/0001_initial_nexora_ai.sql
```

## 4. Build

```bash
npm install
npm run build
```

## 5. Start

```bash
npm run start
```

## 6. Verify

```bash
curl https://your-domain.com/api/health
```

Expected:

```json
{ "ok": true, "database": "reachable" }
```

## 7. Platform deployment

### Vercel

1. Import repository.
2. Add environment variables.
3. Ensure PostgreSQL allows Vercel connections.
4. Run migration from CI or local terminal.
5. Deploy.

### Docker-compatible hosts

Use the standard Next.js production build:

```bash
npm ci
npm run build
npm run start
```

Set `PORT` according to your platform if required.

## 8. Production hardening

- Add rate limiting for `/api/auth/*`, `/api/employees/*/chat`, and upload endpoints.
- Configure production email delivery in `enqueueEmail`.
- Encrypt third-party integration tokens.
- Add object storage and async workers for large documents.
- Add CSP/security headers at your edge proxy.
- Configure backup and point-in-time recovery for PostgreSQL.
- Monitor `/api/health`, error rates, database latency, AI provider latency, and Stripe webhook failures.
- Add Stripe webhooks to reconcile subscriptions in production.
- Add SSO/SAML for enterprise customers if required.

## 9. Customization guide

- Branding: update colors in `src/app/globals.css` and metadata in `src/lib/seo.ts`.
- AI Employees: edit `src/lib/catalog.ts`.
- Pricing: edit `pricingPlans` in `src/lib/catalog.ts`.
- Schema: edit `src/db/schema.ts`, then run `npx drizzle-kit push` or generate migrations.
- Landing content: edit `src/components/landing-page.tsx`.
- Dashboard modules: edit `src/app/dashboard/*` and shared components in `src/components`.

## 10. Maintenance checklist

Weekly:

- Review audit logs.
- Review failed email deliveries.
- Review AI usage and credit consumption.
- Check integration sync status.
- Check database backups.

Monthly:

- Rotate provider credentials when necessary.
- Review feature flags.
- Review subscription states.
- Patch dependencies.
- Re-run validation commands.
