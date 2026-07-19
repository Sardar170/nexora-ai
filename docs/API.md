# NEXORA AI API Documentation

All API routes return JSON except OAuth redirects and logout form redirects. Authenticated routes require the `nexora_session` HttpOnly cookie.

## Health

### `GET /api/health`

Checks database reachability.

Response:

```json
{ "ok": true, "service": "nexora-ai", "database": "reachable", "latencyMs": 12 }
```

## Authentication

### `POST /api/auth/register`

Creates a user, bootstraps a workspace, queues verification email, and sets a secure session.

Body:

```json
{ "name": "Alex Morgan", "email": "alex@company.com", "password": "StrongPass123" }
```

### `POST /api/auth/login`

Verifies password and sets session cookie.

Body:

```json
{ "email": "alex@company.com", "password": "StrongPass123" }
```

### `POST /api/auth/demo`

Creates or reuses the demo super-admin user and redirects the user into a seeded workspace.

### `POST /api/auth/logout`

Revokes the current session and redirects to `/auth`.

### `POST /api/auth/forgot-password`

Queues a password reset email. In development, returns `resetUrl` for testing.

Body:

```json
{ "email": "alex@company.com" }
```

### `POST /api/auth/reset-password`

Consumes a reset token and updates password hash.

Body:

```json
{ "token": "secure-token", "password": "NewStrong123" }
```

### `POST /api/auth/verify-email/request`

Queues a verification email for the current or supplied user.

Body:

```json
{ "email": "alex@company.com" }
```

### `POST /api/auth/verify-email/confirm`

Consumes email verification token.

Body:

```json
{ "token": "secure-token" }
```

### `GET /api/auth/google/start`

Starts Google OAuth. Requires `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`.

### `GET /api/auth/google/callback`

Handles Google OAuth callback, creates or updates user, links OAuth account, creates session, and redirects to `/dashboard`.

## AI Employees

### `POST /api/employees/:slug/chat`

Sends a message to a dedicated AI Employee. Uses OpenAI Responses API if `OPENAI_API_KEY` exists; otherwise uses a deterministic local assistant.

Body:

```json
{
  "message": "Create a launch plan for our new product.",
  "attachments": [{ "name": "brief.pdf", "type": "application/pdf", "size": 12000 }]
}
```

Response:

```json
{
  "ok": true,
  "answer": "...",
  "assistantMessage": { "id": "chat_x", "role": "assistant", "content": "...", "createdAt": "..." }
}
```

### `POST /api/employees/:slug/tasks`

Assigns work to an AI Employee.

Body:

```json
{ "title": "Audit onboarding funnel", "description": "Find top three drop-offs", "priority": "high" }
```

## Knowledge

### `GET /api/knowledge`

Lists workspace knowledge items.

### `POST /api/knowledge`

Indexes a PDF, DOCX, TXT, CSV, URL, or FAQ knowledge source.

Body:

```json
{
  "type": "url",
  "title": "Security Docs",
  "source": "https://example.com/security",
  "content": "Optional fallback content",
  "metadata": { "department": "security" }
}
```

## Search

### `GET /api/search?q=keyword`

Searches employees, tasks, knowledge, integrations, marketplace, billing, and admin surfaces.

## Marketplace

### `POST /api/marketplace/install`

Installs a marketplace item into the current workspace.

Body:

```json
{ "slug": "seo-content-engine" }
```

## Billing

### `POST /api/billing/upgrade`

Creates Stripe Checkout when Stripe is configured, otherwise records local/development plan update.

Body:

```json
{ "plan": "business" }
```

## Integrations

### `POST /api/integrations/connect`

Marks an integration provider as connected and records audit log.

Body:

```json
{ "provider": "slack" }
```

## Admin

### `GET /api/admin/users`

Returns recent users. Requires owner, admin, or super-admin role.

### `GET /api/admin/feature-flags`

Returns feature flags.

### `PATCH /api/admin/feature-flags`

Updates a feature flag.

Body:

```json
{ "key": "voice_tasks", "enabled": true }
```

## Error shape

Errors use:

```json
{ "ok": false, "error": "Message" }
```

## Security notes

- Secrets are read only server-side.
- Sessions are HttpOnly cookies.
- Session tokens and transactional tokens are hashed before persistence.
- Sensitive actions create audit log records.
