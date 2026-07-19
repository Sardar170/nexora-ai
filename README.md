# NEXORA AI — Your Complete AI Workforce

NEXORA AI is a production-ready full-stack SaaS platform built with Next.js App Router, PostgreSQL, and Drizzle ORM. It presents a premium AI Employee Operating System where companies hire specialized AI Employees, upload company knowledge, assign tasks, monitor progress, connect integrations, install marketplace workflows, manage subscriptions, and operate admin governance.

## What is included

- Premium responsive landing page with animated hero, particles, dashboard preview, scroll reveals, employee showcase, features, workflow, integrations, testimonials, pricing, FAQ, and footer.
- Secure authentication: sign up, login, Google OAuth routes, forgot password, reset password, email verification, HttpOnly sessions, password hashing, and audit logging.
- Luxury dashboard: welcome area, AI activity overview, analytics, task overview, notifications, global search, recent activity, quick actions, charts, and workspace selector.
- 20 AI Employees: AI CEO, AI Business Consultant, AI Sales Manager, AI Marketing Manager, AI Customer Support, AI Content Writer, AI Copywriter, AI Graphic Designer, AI Video Creator, AI Web Developer, AI Software Engineer, AI SEO Expert, AI Data Analyst, AI HR Manager, AI Finance Manager, AI Legal Assistant, AI Research Assistant, AI Automation Engineer, AI Project Manager, and AI Email Assistant.
- Dedicated employee chat, task assignment, progress tracking, memory, file metadata support, browser voice input, performance metrics, and productivity scoring.
- Workspace collaboration: projects, tasks, notes, comments schema, notifications, and activity timeline.
- Knowledge base ingestion: PDF, DOCX, TXT, CSV, URL, and FAQ records. TXT/CSV are text-extracted in browser; URLs are fetched server-side; binary files are indexed by metadata and best-effort text where browser extraction is available.
- Automations and integrations: Gmail, Google Drive, Google Calendar, Slack, Discord, Telegram, WhatsApp, WordPress, Shopify, Stripe, GitHub, Notion, and n8n integration records and connection route.
- Marketplace: install additional employees, templates, workflows, prompts, and automation packs.
- Admin panel: user management, subscription analytics, system monitoring, AI usage, content moderation surface, feature flags, and audit logs.
- Settings: profile, security, billing, API keys, notifications, language, theme, and team permissions.
- Billing: Free, Pro, Business, Enterprise plans, billing dashboard, usage meter, Stripe Checkout integration hook, and local upgrade flow.
- SEO: metadata, Open Graph, Twitter cards, robots, sitemap, and accessible semantic structure.
- Error handling: global error UI, not-found UI, health check, JSON error helpers, and API response conventions.
- Exportable documentation, environment example, Drizzle schema, and initial SQL migration.

## Tech stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- PostgreSQL
- Drizzle ORM and drizzle-kit
- Native Node.js crypto for password/session security
- OpenAI Responses API via server-side fetch when configured

## Repository structure

```text
src/
  app/
    api/                 Route handlers for auth, AI, knowledge, billing, admin, marketplace, health
    auth/                Login, signup, verification, reset pages
    dashboard/           Authenticated SaaS application pages
    globals.css          Design system, animations, glassmorphism, theme support
    layout.tsx           Root metadata and app shell
    page.tsx             Premium landing page
  components/            Reusable UI and client interaction components
  db/                    Drizzle connection and schema
  lib/                   Auth, AI provider, catalog, workspace seed/data, API helpers, SEO
  types/                 Browser speech recognition types
drizzle/
  0001_initial_nexora_ai.sql
.env.example
drizzle.config.json
next.config.ts
package.json
tsconfig.json
```

## Installation

1. Clone or export the project.
2. Install dependencies:

```bash
npm install
```

3. Copy environment variables:

```bash
cp .env.example .env
```

4. Set `DATABASE_URL` in `.env`.
5. Start PostgreSQL locally. The default expected URL is:

```text
postgresql://postgres:postgres@127.0.0.1:5432/app_db
```

6. Apply the schema:

```bash
npx drizzle-kit push
```

7. Run the development server:

```bash
npm run dev
```

8. Open `http://localhost:3000`.

## Local development workflow

```bash
npm install
npx drizzle-kit push
npm run dev
```

Useful validation commands:

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

## Authentication setup

Email/password authentication works out of the box using:

- `crypto.scrypt` password hashing
- 30-day HttpOnly session cookies
- SHA-256 token hashes in PostgreSQL
- password reset tokens
- email verification tokens
- audit logs

Email delivery is implemented as a database outbox in `email_deliveries`. If `RESEND_API_KEY` or SMTP variables are configured, the status is queued for provider delivery. Connect your preferred provider by replacing `enqueueEmail` in `src/lib/auth.ts` with the provider SDK or API call.

### Google login

Create OAuth credentials in Google Cloud Console and set:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=https://your-domain.com/api/auth/google/callback
```

The app uses `/api/auth/google/start` and `/api/auth/google/callback`.

## Database setup

The Drizzle schema is in `src/db/schema.ts`. The initial SQL migration is in `drizzle/0001_initial_nexora_ai.sql`.

Apply schema directly in development:

```bash
npx drizzle-kit push
```

For managed production databases, run the SQL migration through your database migration runner or CI/CD pipeline.

## AI provider integration

Set:

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

AI chat calls are proxied through `/api/employees/[slug]/chat`, so secrets never reach the browser. If `OPENAI_API_KEY` is absent, the app returns a deterministic local response using employee profile and knowledge context for safe development.

## Third-party integration setup

The app includes integration records, UI surfaces, status management, and `/api/integrations/connect`. For production OAuth to Gmail, Drive, Calendar, Slack, Discord, Shopify, GitHub, Notion, WordPress, WhatsApp, Telegram, and n8n:

1. Add provider credentials to `.env`.
2. Create provider-specific OAuth start/callback routes based on the Google implementation.
3. Store encrypted provider access tokens in a dedicated token table or extend `integrations.config` with envelope encryption.
4. Trigger automation runs through webhooks or scheduled jobs.
5. Record all state changes in `audit_logs`.

## Billing setup

The billing page supports local plan updates and Stripe Checkout when configured.

Set:

```env
STRIPE_SECRET_KEY=
STRIPE_PRICE_PRO=
STRIPE_PRICE_BUSINESS=
```

`/api/billing/upgrade` creates a Stripe Checkout session when keys and price IDs exist. Enterprise requests are recorded as audit events for sales follow-up.

## Knowledge base notes

Implemented ingestion paths:

- TXT/CSV/Markdown: browser text extraction and DB indexing
- Website URLs: server fetch with script/style stripping
- FAQs: manual structured text
- PDF/DOCX: accepted and indexed with metadata plus browser best-effort text extraction

For production-grade PDF/DOCX OCR and layout extraction, add one of the following:

- a document extraction API such as Unstructured, AWS Textract, Google Document AI, or Azure AI Document Intelligence
- server packages such as `mammoth` for DOCX and a maintained PDF parser
- object storage for original files plus async extraction workers

The exact implementation path is: upload files to object storage, enqueue an extraction job, store extracted text in `knowledge_items.content`, and update `knowledge_items.status` from `processing` to `indexed`.

## Demo data

A demo workspace is created by `/api/auth/demo` and by new account bootstrap. It seeds:

- all 20 AI Employees
- tasks and progress
- knowledge base examples
- integrations
- automation runs
- marketplace items
- notifications
- notes
- feature flags
- audit logs

Use the “Open demo workspace” button on the auth page.

## API documentation

See `docs/API.md` for route-by-route details.

## Production deployment guide

See `docs/DEPLOYMENT.md` for deployment steps and hardening notes.

## Security best practices implemented

- HttpOnly, SameSite=Lax session cookies
- secure cookies in production
- hashed session tokens
- scrypt password hashing with salt
- password strength validation
- audit logs for sensitive actions
- server-side AI and OAuth secrets
- generic forgot-password responses to reduce account enumeration
- typed Drizzle schema and PostgreSQL constraints

Recommended production additions:

- rate limiting for auth and AI routes
- bot protection on auth forms
- SMTP/Resend provider implementation
- encrypted integration tokens
- SSO/SAML for enterprise tenants
- background job processing for document extraction and automations
- CSP and security headers at the edge/proxy

## Performance optimization

- Server-rendered app routes
- Tailwind utility CSS
- CSS-only gradients and particles instead of heavy media
- dynamic dashboard pages to avoid build-time database reads
- route-level data loading
- concise API payloads
- reduced-motion support
- no unnecessary client libraries for icons/charts

## Accessibility and responsive design

- Semantic landmarks and headings
- Keyboard accessible links/buttons/forms
- visible focusable inputs
- reduced motion support
- responsive grids and mobile dashboard navigation
- high-contrast dark UI hierarchy

## Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit"
}
```

## Dependency list

Runtime:

- `next`
- `react`
- `react-dom`
- `drizzle-orm`
- `pg`
- `dotenv`

Development:

- `typescript`
- `tailwindcss`
- `@tailwindcss/postcss`
- `postcss`
- `drizzle-kit`
- `eslint`
- `eslint-config-next`
- `@types/node`
- `@types/pg`
- `@types/react`
- `@types/react-dom`

## Deployment checklist

1. Provision PostgreSQL.
2. Set environment variables.
3. Apply migration or run `npx drizzle-kit push`.
4. Build with `npm run build`.
5. Start with `npm run start` or platform runtime.
6. Verify `/api/health`.
7. Create demo/admin user or register first owner.
8. Configure OpenAI, Google, Stripe, and email providers as needed.
9. Add rate limiting and provider token encryption for public production traffic.

## Known extension points

The core application is functional. Features that depend on external services are implemented as secure integration hooks and documented for provider-specific completion: production email delivery, provider OAuth for every integration, advanced binary document extraction/OCR, and enterprise SSO.
