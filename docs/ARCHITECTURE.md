# NEXORA AI Architecture

## Layers

1. **Presentation**: Next.js App Router pages and reusable React components.
2. **API**: Route handlers under `src/app/api` for auth, AI, knowledge, marketplace, billing, integrations, admin, and health.
3. **Domain libraries**: `src/lib` contains catalog data, auth/session logic, AI orchestration, workspace bootstrap, validation helpers, and SEO config.
4. **Database**: PostgreSQL via Drizzle ORM, schema in `src/db/schema.ts`.
5. **External providers**: OpenAI, Google OAuth, Stripe, email provider, and future integration providers are accessed only from server-side routes.

## Data model summary

- `users`, `sessions`, `oauth_accounts`, `verification_tokens`, `email_deliveries`
- `workspaces`, `workspace_members`, `subscriptions`
- `ai_employees`, `employee_chats`, `employee_tasks`, `employee_memories`
- `knowledge_items`
- `projects`, `workspace_tasks`, `notes`, `comments`, `notifications`
- `integrations`, `automation_runs`
- `marketplace_items`, `installed_marketplace_items`
- `api_keys`, `feature_flags`, `audit_logs`, `usage_events`

## Request flow examples

### AI chat

1. Browser posts to `/api/employees/[slug]/chat`.
2. Route validates session with `requireUser`.
3. Workspace and employee snapshot are loaded.
4. User message is stored.
5. Knowledge context is loaded.
6. OpenAI Responses API is called if configured; otherwise local deterministic fallback responds.
7. Assistant message, usage event, and audit log are stored.
8. JSON response updates the chat UI.

### Registration

1. Browser posts to `/api/auth/register`.
2. Email/password are validated.
3. Password is hashed with scrypt.
4. User, workspace, subscription, AI Employees, demo tasks, integrations, knowledge, and audit logs are created.
5. Verification token is generated and stored hashed.
6. Email outbox record is created.
7. Secure session cookie is set.

## Scalability notes

- Keep AI provider calls in API routes or background jobs.
- Move long document extraction to workers.
- Use object storage for large files.
- Add caching for public landing assets if needed.
- Add pagination for enterprise-scale workspaces.
- Use row-level authorization checks for every workspace-scoped mutation.
