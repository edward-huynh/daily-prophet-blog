# Void Framework - Complete Documentation

> **Version:** 0.9.3 | **Status:** Private Beta
> **Website:** https://void.cloud/guide
> **GitHub:** https://github.com/voidzero-dev

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Supported App Types](#2-supported-app-types)
3. [Quickstart](#3-quickstart)
4. [Project Structure](#4-project-structure)
5. [Server Routing](#5-server-routing)
6. [Pages Routing](#6-pages-routing)
7. [Edge Routing](#7-edge-routing)
8. [Type Safety](#8-type-safety)
9. [Database](#9-database)
10. [Typed Fetch](#10-typed-fetch)
11. [Key-Value Storage](#11-key-value-storage)
12. [Object Storage](#12-object-storage)
13. [Environment Variables](#13-environment-variables)
14. [AI](#14-ai)
15. [Authentication](#15-authentication)
16. [WebSockets](#16-websockets)
17. [Server-Sent Events](#17-server-sent-events)
18. [Live Event Streams](#18-live-event-streams)
19. [Cron Jobs](#19-cron-jobs)
20. [Queues](#20-queues)
21. [Remote Development](#21-remote-development)
22. [Deployment](#22-deployment)

---

## 1. Introduction

Void is a **Vite plugin + backend SDK + deployment platform** built on Cloudflare Workers. It combines three things into one:

- **Vite plugin** (`voidPlugin()`) — file-based routing, pages mode, codegen, migrations
- **Backend SDK** — `defineHandler`, `defineMiddleware`, `void/db`, `void/kv`, `void/storage`, `void/ai`, `void/auth`
- **Deployment platform** — `void deploy` builds, provisions resources, and deploys to `{slug}.void.app`

### Core Philosophy

- **Write code, not config** — imports drive infrastructure provisioning automatically
- **Types from database to frontend** — Drizzle schema → route handlers → typed fetch client
- **Real runtime in development** — `vite dev` runs in the same runtime as production
- **Deploy that understands the app** — reads migrations, provisions resources, ships to edge

### How It Works

```
vite.config.ts                →  voidPlugin()
import { db }                 →  D1 database (auto-provisioned)
import { kv }                 →  KV namespace (auto-provisioned)
import { storage }            →  R2 bucket (auto-provisioned)
import { ai }                 →  Workers AI inference (metered)
db/schema.ts                  →  Drizzle schema (source of truth)
db/migrations/*.sql           →  Applied to D1 on deploy
void deploy                   →  Live at https://<slug>.void.app
```

---

## 2. Supported App Types

Void auto-detects app type from project structure:

| Priority | Condition | Type |
|----------|-----------|------|
| 1 | `--dir` flag | Static (or SPA with `--spa`) |
| 2 | Known SSG in deps (vitepress, docusaurus) | Static |
| 3 | Meta-framework packages in deps | Framework |
| 4 | Backend files exist (`routes/`, `pages/`, etc.) | Void app |
| 5 | `vite` in deps, no backend files | SPA |
| 6 | `dist/index.html` exists | Static |

### Void Apps
Full-stack apps using Void's framework layer. Supports `routes/`, `pages/`, `middleware/`, `crons/`, `queues/`, auth, typed fetch.

### Meta Frameworks
TanStack Start, React Router v7, SvelteKit, Nuxt, Astro, Analog — Void handles bindings, DB, migrations, deployment.

### Static Sites
SPAs, VitePress, pre-built directories — assets served from edge with automatic caching.

---

## 3. Quickstart

```bash
# Install
npm install -D void

# Interactive setup (empty directory)
npx void init

# Or add to existing Vite app
npm install -D void
# Add to vite.config.ts:
import { voidPlugin } from 'void';
export default defineConfig({ plugins: [voidPlugin()] });
npx void init

# Run locally
npm run dev

# Deploy
void deploy
```

---

## 4. Project Structure

```
routes/          → API endpoints (file-based routing, Hono)
pages/           → Full-stack server-rendered pages
middleware/      → Global request middleware (numeric prefix ordering)
db/
  schema.ts      → Drizzle schema (source of truth)
  migrations/    → Generated SQL migrations
crons/           → Scheduled cron jobs
queues/          → Async queue consumers
src/             → Shared app code
public/          → Static assets (served as-is)
.void/           → Auto-generated (gitignored)
vite.config.ts   → Vite config with voidPlugin()
void.json        → Void project config
env.ts           → Typed environment variables
```

### Route File Rules
- `[id]` → dynamic segment (`:id`)
- `[...slug]` → catch-all
- `(group)/` → route groups (organize without affecting URL)
- `_` prefix → ignored
- `.dev` / `.prod` suffix → environment-specific

---

## 5. Server Routing

### Basic Handler

```ts
// routes/api/hello.ts → GET /api/hello
import { defineHandler } from 'void';

export const GET = defineHandler((c) => {
  return { message: 'Hello!', timestamp: Date.now() };
});
```

### Multiple Methods

```ts
// routes/api/users/index.ts → GET + POST /api/users
export const GET = defineHandler(async () => {
  return await db.select().from(users);
});

export const POST = defineHandler(async (c) => {
  const body = await c.req.json();
  await db.insert(users).values({ name: body.name });
  return { created: true };
});
```

### Validation

```ts
export const POST = defineHandler.withValidator({
  body: insertUserSchema,  // from Drizzle schema or Standard Schema
})(async (c, { body }) => {
  const [created] = await db.insert(users).values(body).returning();
  return created;
});
```

### Middleware

**Global** (`middleware/01.logger.ts`):
```ts
export default defineMiddleware(async (c, next) => {
  console.log(c.req.method, c.req.path);
  await next();
});
```

**Per-route**:
```ts
export const GET = defineHandler(
  cors({ origin: 'https://app.example.com' }),
  addServerTiming,
  (c) => { return { stats: '...' }; },
);
```

**Context Variables**:
```ts
declare module 'void' {
  interface CloudContextVariables {
    requestId: string;
  }
}
// Now c.get("requestId") returns string with full type safety
```

---

## 6. Pages Routing

Inspired by Inertia.js — server returns data, component receives as props. Framework agnostic (React, Vue, Svelte, Solid).

### Setup

```bash
npm install @void/react  # or @void/vue, @void/svelte, @void/solid
```

```ts
// vite.config.ts
import { voidPlugin } from 'void';
import { voidReact } from '@void/react/plugin';
export default defineConfig({ plugins: [voidPlugin(), voidReact()] });
```

### File Structure

```
pages/
  layout.tsx          → Root layout (wraps all pages)
  index.tsx           → /
  index.server.ts     → Server-side loader & action for /
  users/
    layout.tsx        → Nested layout for /users/*
    [id].tsx          → /users/:id
    [id].server.ts    → Server-side loader & action
  blog/
    hello.md          → /blog/hello (Markdown page)
```

### Navigation Protocol

| Request | Response |
|---------|----------|
| Initial page load | Full SSR HTML, client hydrates |
| Subsequent navigation | JSON with component name + props |
| Form submission | Runs action, returns fresh props or redirect |

### Link Component

```tsx
import { Link } from "@void/react";

<Link href="/users">Users</Link>
<Link href="/users" data={{ page: 2 }}>Filtered</Link>
<Link href="/users" replace>Users</Link>
<Link href="/settings" onNavigate={(e) => { if (!confirm('Leave?')) e.preventDefault(); }}>Settings</Link>
```

### Programmatic Navigation

```ts
import { useRouter } from '@void/react';
const router = useRouter();
router.visit('/users');
router.refresh();
router.visit('/logout', { method: 'POST' });
```

---

### 6.1 Layouts & Shared Data

**Layout Nesting:**
```tsx
// pages/layout.tsx
import { useShared, Link } from '@void/react';

export default function Layout({ children }) {
  const { auth } = useShared();
  return (
    <>
      <nav>
        <Link href="/">Home</Link>
        {auth?.user && <span>{auth.user.name}</span>}
      </nav>
      <main>{children}</main>
    </>
  );
}
```

**Named Layouts:**
```tsx
export const layout = 'landing';     // Replace innermost layout
export const layout = '!landing';    // Replace entire chain
export const layout = false;         // No layout wrapping
```

**Shared Data (from middleware):**
```ts
// middleware/01.auth.ts
declare module 'void' {
  interface CloudContextVariables {
    shared: { auth: { user: AuthUser | null } };
  }
}
export default defineMiddleware(async (c, next) => {
  c.set('shared', { auth: { user: getUser() } });
  await next();
});
```

```tsx
// In any page component
const { auth } = useShared(); // typed automatically
```

---

### 6.2 Loaders & Props

```ts
// pages/users/index.server.ts
import { defineHandler, type InferProps } from 'void';

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  return { users: await db.select().from(users) };
});
```

```tsx
// pages/users/index.tsx
import type { Props } from './index.server';
export default function UsersPage({ users }: Props) {
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

**Deferred Props** (stream slow data):
```ts
export const loader = defineHandler(async (c) => {
  return {
    projects: await db.select().from(projects),  // fast
    usage: defer(async () => await fetchUsageMetrics()),  // streams when ready
  };
});
```

---

### 6.3 Actions & Forms

**Single Action:**
```ts
export const action = defineHandler.withValidator({
  body: insertUserSchema,
})(async (c, { body }) => {
  await db.insert(users).values(body);
  // No return → re-runs loader, page re-renders
});
```

**Named Actions:**
```ts
export const actions = {
  update: defineHandler.withValidator({ body: updateUserSchema })(async (c, { body }) => { ... }),
  delete: defineHandler(async (c) => { ... }),
  default: defineHandler(async (c) => { /* runs on bare POST */ }),
};
```

**useForm:**
```tsx
const form = useForm('/users/create', { name: '', email: '' });

<form action={form.post}>
  <input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
  {form.errors.name && <span>{form.errors.name}</span>}
  <button disabled={form.pending}>Create</button>
</form>
```

**action() helper** (programmatic, no form state):
```ts
const result = await action('/?delete-user', { data: { id: 42 }, method: 'DELETE' });
if (!result.ok) showToast(result.error.message);
```

---

### 6.4 View Transitions

```ts
// vite.config.ts
voidReact({ viewTransitions: true })
```

```tsx
<Link href="/settings" viewTransition={false}>Settings</Link>
```

---

### 6.5 Head Management

Three layers: **page > middleware > config**

```ts
// pages/posts/[slug].server.ts
export const head = defineHead<Props>((c, props) => ({
  title: props.post.title,
  meta: [
    { name: 'description', content: props.post.excerpt },
    { property: 'og:title', content: props.post.title },
  ],
}));
```

```json
// void.json
{ "head": { "titleTemplate": "%s | My Site", "htmlAttrs": { "lang": "en" } } }
```

---

### 6.6 Islands (Partial Hydration)

```tsx
// pages/blog/index.island.tsx
import Counter from './_Counter' with { island: 'load' };
import PostForm from './_PostForm' with { island: 'visible' };

// Hydration strategies: "load" | "visible" | "idle" | "media:(query)"
```

Island pages use `useIslandForm` instead of `useForm` and regular `<a>` tags instead of `<Link>`.

---

### 6.7 Markdown Pages

```bash
npm install @void/md
```

```ts
// vite.config.ts
import { voidMarkdown } from '@void/md/plugin';
export default defineConfig({ plugins: [voidPlugin(), voidReact(), voidMarkdown()] });
```

```md
<script>
import Counter from "../components/Counter.vue" with { island: "visible" }
</script>

---
title: Getting Started
description: Learn how to use Void
---

# Getting Started
<Counter />
```

Features: containers (`:::tip`), GitHub alerts, Shiki syntax highlighting, line highlighting, copy button, TOC (`[[toc]]`), heading anchors.

---

## 7. Edge Routing

### Static Assets Caching
Assets served from edge with proper cache headers automatically.

### Revalidation (ISR)
Stale-while-revalidate caching for dynamic pages.

### Edge Prerendering
Prerender pages at deploy time for faster initial load.

### Custom Headers
Configure response headers per route.

### Redirects & Rewrites
Declare in `void.json` under `routing.redirects` / `routing.rewrites`, or in `public/_redirects`.

---

## 8. Type Safety

End-to-end types from Drizzle schema → handlers → client:

```ts
// Server
export const GET = defineHandler(async (c) => {
  return db.select({ name: users.name, email: users.email }).from(users);
});

// Client — fully typed, no annotations needed
const users = await fetch('/api/users');
//    ↑ { name: string; email: string }[]
```

**Type Pipeline:**
1. Drizzle schema → DB column types
2. Route handlers → return types + validator schemas → RouteMap
3. Page loaders → InferProps → component props
4. Page actions → validator schemas → useForm typed data/errors

**Serialization:** `Date` → `string`, `Response` excluded, `bigint`/`Function`/`undefined` excluded.

---

## 9. Database

Drizzle ORM integration. Zero extra install.

### Schema

```ts
// db/schema.ts
import { sqliteTable, text, integer } from 'void/schema-d1';
import { sql } from 'void/db';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});
```

### Querying

```ts
import { db, eq, and, or, desc } from 'void/db';
import { users } from '@schema';

// Select
const allUsers = await db.select().from(users);
const admins = await db.select().from(users).where(eq(users.role, 'admin'));

// Insert
await db.insert(users).values({ name: 'Alice', email: 'alice@example.com' });
const [created] = await db.insert(users).values({ name: 'Bob' }).returning();

// Update
await db.update(users).set({ role: 'admin' }).where(eq(users.id, 1));

// Delete
await db.delete(users).where(eq(users.id, 1));

// Joins
const results = await db.select({ id: posts.id, author: users.name })
  .from(posts).innerJoin(users, eq(posts.userId, users.id));

// Relational
const usersWithPosts = await db.query.users.findMany({ with: { posts: true } });
```

### Schema-Derived Validators

```ts
import { createInsertSchema } from 'void/drizzle-zod';
export const insertUserSchema = createInsertSchema(users, {
  name: (schema) => schema.min(1),
  email: (schema) => schema.email(),
});
```

Also supports Valibot (`void/drizzle-valibot`) and ArkType (`void/drizzle-arktype`).

### CLI Commands

| Command | Purpose |
|---------|---------|
| `void db push` | Apply schema directly (no migration files) |
| `void db generate` | Generate SQL migrations from schema changes |
| `void db migrate` | Apply pending migrations locally |
| `void db status` | Show schema drift and pending migrations |
| `void db seed` | Reset + run seed file |
| `void db studio` | Open Drizzle Studio |

### Dialects

| | D1 (SQLite) | PostgreSQL |
|---|---|---|
| Config | Default (no config) | `"database": "pg"` in void.json |
| Managed by | Void | Bring your own (Hyperdrive) |
| Best for | Read-heavy, prototyping | Write-heavy, complex queries |

---

## 10. Typed Fetch

```ts
import { fetch } from 'void/client';

// GET — return type inferred
const users = await fetch('/api/users');

// POST — body type-checked
await fetch('/api/users', {
  method: 'POST',
  body: { name: 'Alice', email: 'alice@example.com' },
});

// Dynamic params
const user = await fetch('/api/users/:id', { params: { id: '42' } });

// Query params
const data = await fetch('/api/search', { query: { q: 'hello' } });
```

**Isomorphic during SSR** — calls `app.fetch()` directly, no HTTP round-trip. Auto-forwards `cookie` and `authorization` headers.

**Error handling:**
```ts
import { fetch, FetchError } from 'void/client';
try {
  await fetch('/api/users/:id', { params: { id: '999' } });
} catch (e) {
  if (e instanceof FetchError) {
    console.log(e.status); // 404
    console.log(e.data);   // parsed response body
  }
}
```

---

## 11. Key-Value Storage

```ts
import { kv } from 'void/kv';

// Basic operations
const user = await kv.get<User>('user:123');
await kv.put('user:123', { name: 'Alice' });
await kv.put('session:abc', data, { ttl: 3600 });
await kv.delete('user:123');
const result = await kv.list({ prefix: 'user:', limit: 100 });

// Typed maps (auto-prefix)
const sessions = kv.map<Session>('sessions');
await sessions.put('abc', { userId: 1 }, { ttl: 3600 });
// KV key: "sessions:abc"
const session = await sessions.get('abc');
```

Auto JSON serialization/deserialization. Escape hatch: `c.env.KV` for raw KVNamespace.

---

## 12. Object Storage

```ts
import { storage } from 'void/storage';

// Full R2Bucket API — no abstraction
await storage.put('uploads/photo.jpg', file, { httpMetadata: { contentType: 'image/jpeg' } });
const object = await storage.get('uploads/photo.jpg');
await storage.delete('uploads/photo.jpg');
const listed = await storage.list({ prefix: 'uploads/' });
const head = await storage.head('uploads/photo.jpg');
```

**Serving files:**
```ts
export const GET = defineHandler(async (c) => {
  const object = await storage.get(c.req.param('key'));
  if (!object) return c.notFound();
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  return new Response(object.body, { headers });
});
```

---

## 13. Environment Variables

### env.ts (recommended)

```ts
// env.ts
import { defineEnv, string, number, boolean, oneOf, url } from 'void/env';

export default defineEnv({
  STRIPE_KEY: string(),
  PORT: number().default(3000),
  NODE_ENV: oneOf(['development', 'production']),
  WEBHOOK_URL: url(),
  DEBUG: boolean().optional(),
  VITE_APP_TITLE: string(),  // VITE_ prefix → exposed to client
});
```

```ts
// Usage
import { env } from 'void/env';
console.log(env.STRIPE_KEY);  // typed as string
console.log(env.PORT);        // typed as number
```

### Validation Phases

| Phase | Behavior |
|-------|----------|
| Dev server start | Warns about missing/invalid keys |
| First runtime access | Throws `EnvValidationError` |
| `void env check` | Validates .env files, exits non-zero on failure |
| `void deploy` | Hard-errors before upload if keys missing |

### .env Files

| File | Loaded in dev | Shipped on deploy |
|------|---------------|-------------------|
| `.env` | yes | yes |
| `.env.local` | yes | no |
| `.env.production` | yes | yes |
| `.env.production.local` | yes | no |

### Production Secrets

```bash
void secret put STRIPE_KEY            # prompts for value
void secret sync .env.production      # bulk upload
void secret list
void secret delete STRIPE_KEY
```

### Scaffolding

```bash
void env example           # creates .env.example from schema
void env types             # regenerate .void/env.d.ts
```

---

## 14. AI

```ts
import { ai } from 'void/ai';

// Basic usage
const result = await ai.run('@cf/meta/llama-3.1-8b-instruct', {
  messages: [{ role: 'user', content: prompt }],
});

// Streaming
export const POST = defineHandler(async (c) => {
  return ai.stream('@cf/meta/llama-3.1-8b-instruct', {
    messages: [{ role: 'user', content: prompt }],
  });
});

// List models
const models = await ai.models({ task: 'Text Generation' });

// Provider-native (OpenAI)
const response = await ai.provider('openai').fetch('/chat/completions', {
  body: { model: 'gpt-4o', messages: [{ role: 'user', content: prompt }] },
});

// Image generation
return ai.image('@cf/black-forest-labs/flux-1-schnell', { prompt });
```

**Provider key convention:** `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`, etc.

**Usage limits (neurons/month):** Free: 100K, Solo: 300K, Pro: 500K.

---

## 15. Authentication

Built on Better Auth. Void-managed for Void apps only.

### Quick Setup

```json
// void.json
{ "auth": { "providers": ["email", "google", "github"] } }
```

### Client

```ts
import { auth } from 'void/client';
await auth.signUp.email({ email: 'alice@example.com', password: 's3cret', name: 'Alice' });
await auth.signIn.email({ email: 'alice@example.com', password: 's3cret' });
await auth.signOut();
```

### Server

```ts
import { getSession, getUser, requireAuth } from 'void/auth';

// Gate access
export const GET = defineHandler((c) => {
  const user = requireAuth(c);  // throws 401 if not authenticated
  return { email: user.email };
});

// Allow unauthenticated
const user = getUser();  // AuthUser | null
const session = getSession();  // { user, session } | null
```

### Customization

```ts
// auth.ts
import { defineAuth } from 'void/auth';
export default defineAuth(({ defaults }) => ({
  ...defaults,
  trustedOrigins: ['https://example.com'],
}));
```

---

## 16. WebSockets

Cloudflare Durable Object-backed. Void apps only.

### defineRoom (shared room)

```ts
// routes/chat/[room].ws.ts
import { defineRoom } from 'void/ws';

export default defineRoom({
  messages: {
    client: ClientMessageSchema,
    server: ServerMessageSchema,
  },
  async onConnect(ctx) {
    await ctx.room.broadcast({ type: 'chat.joined', userId: ctx.user!.id }, [ctx.connection.id]);
  },
  async onMessage(ctx, event) {
    await ctx.room.broadcast({ type: 'chat.message', id: crypto.randomUUID(), text: event.text });
  },
});
```

### Client

```ts
import { connect } from 'void/ws';
const socket = connect('/chat/:room', { params: { room: 'general' } });
socket.on('message', (event) => { if (event.type === 'chat.message') console.log(event.text); });
socket.send({ type: 'chat.message', text: 'hello' });
```

---

## 17. Server-Sent Events

```ts
// routes/api/events.ts
import { eventStream } from 'void/sse';

export const GET = defineHandler((c) => {
  return eventStream(async (stream) => {
    await stream.send({ event: 'ready', data: { now: Date.now() } });
    const timer = setInterval(() => {
      void stream.send({ event: 'tick', data: { now: Date.now() } }).catch(() => stream.close());
    }, 1000);
    await stream.closed;
    clearInterval(timer);
  }, { signal: c.req.raw.signal });
});
```

**Client:**
```ts
import { connectEventStream } from 'void/sse/client';
const stream = connectEventStream('/api/events', { withCredentials: true });
stream.on('tick', (event) => console.log(event.data.now));
```

---

## 18. Live Event Streams

Durable Object-backed fanout over SSE for multi-topic subscriptions.

```ts
// src/live.ts
import { defineLiveStream } from 'void/live';
export const live = defineLiveStream({ id: 'app', allowAnonymousControl: true });

// routes/live.ts
export const GET = defineHandler((c) => live.connect(c));
export const POST = defineHandler((c) => live.control(c));
```

**Browser:**
```ts
import { connectLiveStream } from 'void/live/client';
const stream = connectLiveStream('/live');
await stream.subscribe({ id: 'post-card', topic: 'post:12', onEvent(event) { ... } });
```

**Publish:**
```ts
await live.publish('post:12', { title: 'Updated' }, { type: 'updated', eventId: 'post-12-v8' });
```

**Limits:** 256 subscriptions per connection/topic, 100 ops per control request, 64 KiB per event.

---

## 19. Cron Jobs

```ts
// crons/hourly-heartbeat.ts
import { defineScheduled } from 'void';

export const cron = '0 * * * *';  // or array: ['0 * * * *', '30 * * * *']

export default defineScheduled(async (controller, env) => {
  await env.KV.put('jobs:last-heartbeat', controller.scheduledTime.toString());
});
```

**Local dev trigger:**
```bash
curl -X POST http://localhost:5173/__void/scheduled \
  -H "x-void-dev-trigger: <token>" \
  -d '{"cron":"0 * * * *","scheduledTime":<unix_ms>}'
```

---

## 20. Queues

```ts
// queues/emails.ts
import { defineQueue } from 'void';

export const maxBatchSize = 50;
export const maxBatchTimeout = 10;
export const maxRetries = 5;

export default defineQueue<Message>(async (batch, env) => {
  for (const msg of batch.messages) {
    try {
      await processMessage(msg.body);
      msg.ack();
    } catch {
      msg.retry({ delaySeconds: 30 });
    }
  }
});
```

**Sending:**
```ts
import { queues } from 'void/queues';
await queues.emails.send({ to: order.email, subject: 'Order confirmed' });
```

---

## 21. Remote Development

Connect local dev server to real deployed resources (D1, KV, R2).

```json
// void.json — persistent
{ "remote": true }
```

```bash
# One-off
VOID_REMOTE=1 vite dev
```

**Supported bindings:**

| Binding | Local | Remote |
|---------|-------|--------|
| D1 | Local SQLite via Miniflare | Remote D1 database |
| KV | Local file-backed KV | Remote KV namespace |
| R2 | Local file-backed R2 | Remote R2 bucket |
| AI | Always proxied | Always proxied |

**Limitations:** Network latency, no R2 multipart uploads, no `db.dump()`, writes affect real data.

---

## 22. Deployment

### CLI

```bash
void init               # handles auth + project setup
void deploy             # auto-detects, builds, deploys
void deploy --project my-app   # target specific project
void deploy --dir ./dist       # deploy pre-built static directory
```

### Deploy Flow

1. Build the app
2. Read SQL migrations from `db/migrations/`
3. Fail if schema has drifted
4. Apply pending migrations
5. Make deploy live

### GitHub Actions

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: voidzero-dev/setup-vp@v1
        with:
          node-version: '22'
          cache: true
      - run: vp exec void deploy
        env:
          VOID_TOKEN: ${{ secrets.VOID_TOKEN }}
          VOID_PROJECT: my-app
```

### Other Targets

- **Self-hosted Cloudflare:** see Cloudflare integration guide
- **Node.js/Bun/Deno:** set `target` in `void.json` — builds standalone server (no Void platform features)

---

## Appendix: Key Imports

| Import | Purpose |
|--------|---------|
| `import { defineHandler } from 'void'` | API route handler |
| `import { defineMiddleware } from 'void'` | Global middleware |
| `import { basicAuth } from 'void'` | Basic auth middleware |
| `import { defineScheduled } from 'void'` | Cron job handler |
| `import { defineQueue } from 'void'` | Queue consumer handler |
| `import { defer } from 'void'` | Deferred props for streaming |
| `import { ValidationError } from 'void'` | Custom validation errors |
| `import { db } from 'void/db'` | Drizzle database instance |
| `import { kv } from 'void/kv'` | KV storage client |
| `import { storage } from 'void/storage'` | R2 object storage |
| `import { ai } from 'void/ai'` | AI inference client |
| `import { env } from 'void/env'` | Typed environment variables |
| `import { fetch } from 'void/client'` | Typed fetch client |
| `import { connect } from 'void/ws'` | WebSocket client |
| `import { auth } from 'void/client'` | Auth client |
| `import { requireAuth, getUser } from 'void/auth'` | Server auth helpers |
| `import { queues } from 'void/queues'` | Typed queue producer |
