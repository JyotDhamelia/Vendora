# Vendora AI Features: Detailed Implementation Plan (v2)

> **Source spec**: Vendora AI Features: Requirements Spec
> **Scope**: Integrate 4 AI features (F1-F4) into the existing Vendora monorepo without a separate service or database. Every AI feature is optional and failure-tolerant.
> **v2 changes**: Items tagged **[UPDATED]** or **[NEW]** are changes from v1 (review gaps and Render free-tier keep-alive). Anything marked **[DECISION]** needs the owner's confirmation before implementation.

---

## 1. Codebase Findings

- **Stack**: TypeScript monorepo (`shared/`, `server/`, `client/`) using npm workspaces.
- **Models (`server/models/`)**:
  - **Product**: `name`, `description`, `price`, `category` (string), `image`, `stock`, `vendor` (ObjectId -> User), `shop` (ObjectId -> Shop), `isActive`, timestamps. No `title`, `shortDescription`, `brand`, `tags`, `features`.
  - **Order**: `user`, `items: [{ product, quantity, price }]`, `totalAmount`, `status` (`pending | processing | shipped | delivered | cancelled`), `paymentStatus` (`pending | completed | failed | refunded`), `paymentMethod`, `orderDate`. Statuses are order-level, not item-level.
  - **User / Shop**: `User.role` is `customer | vendor | admin`; `Shop.owner` references User.
  - **Reviews**: only `ShopRating` exists. No product review model, although `client/src/pages/ProductDetail.tsx` already calls `GET /api/products/:id/reviews` (404 silently caught).
- **Vendor orders/revenue**: `GET /api/orders` returns the customer's own orders. `VendorOrders.tsx` uses it. No vendor revenue endpoint exists.
- **Search**: `server/routes/search.ts` uses `$regex` over Product, Shop, Category.
- **Auth/validation**: `server/middleware/auth.ts` sets `req.user = { userId, id, _id, email, role, name }`. Only `admin.ts` exists (no generic `requireRole`). Zod validation via `server/middleware/validate.ts` and `shared/src/schemas/`. Errors go through `errorHandler.ts`. No rate-limit library installed.
- **Frontend**: React 18, MUI v6, Redux Toolkit, React Router v7, `axiosClient`. Currency is INR via `formatCurrency.ts`. No chart library installed.
- **DB/tests**: `db.ts` defaults to local MongoDB if `MONGODB_URI` is unset; `.env.example` shows an Atlas URI. `jest` and `supertest` are listed but no Jest config or tests exist.

---

## 2. Spec vs. Codebase Conflicts and Resolutions

| Spec assumption | Reality | Resolution |
|---|---|---|
| Product-level reviews; item-level statuses | Only `ShopRating`; order-level status | **F2**: add `ProductReview` model and `GET/POST /api/products/:id/reviews`. **F4**: aggregate orders by unwinding `items` and joining Product on `vendor`. |
| `title`, `shortDescription`, `tags`, `features`, `brand` | Product has `name`, `description`, `price`, `category` only | Map `title` -> `name`. Keep Product additive (embedding fields only). F3 "Apply" fills `name`, `description` (optionally merged with features), `category`. |
| Existing vendor revenue logic | None | One shared `vendorAnalyticsService` used by both F4 and a new `GET /api/orders/vendor`, so dashboard and AI numbers always match. |
| Vendor role middleware | Only `auth` and `admin` | Add `requireRole(...roles)` in `server/middleware/role.ts`. |
| Atlas Vector Search | Local or Atlas both supported | `vectorSearch()` behind one interface, `AI_VECTOR_BACKEND=atlas | memory`. **[UPDATED]** Production (Render) must use `atlas`. |
| Chart library, rate limiter, Jest config | None present | Install `@google/genai`, `express-rate-limit`, `recharts`. **[UPDATED]** Pick Recharts (no SVG alternative). Add Jest config with `ts-jest` and `mongodb-memory-server`. |

---

## 3. Decisions and Global Rules **[NEW]**

### 3.1 Finalized decisions (locked in)

- **Revenue definition.** Count an order item as revenue when `status != 'cancelled'` AND (`paymentStatus = 'completed'` OR (`paymentMethod = 'cod'` AND `status = 'delivered'`)). This handles both Razorpay (`paymentStatus = 'completed'`) and Cash on Delivery (`cod`) orders accurately.
- **Revenue amount** = `items.price * items.quantity` (the price stored on the order line), never the product's current price and never `Order.totalAmount`, because one order may contain items from several vendors.
- **Roles.** F4 and `GET /api/orders/vendor` are **vendor only**. An admin has no shop, so allowing admin would return empty data and weaken isolation. F3 may allow `vendor` and `admin` (per existing RBAC).
- **ProductReview eligibility.** Enforce unique `(product, user)` index; allow any authenticated user to review (no prior-purchase gate) for smooth demo/recruiter testing.
- **Cold-start retry.** `axiosClient` uses a 60s timeout and retries once on network/timeout errors for **idempotent `GET` requests only** (never retry `POST`/`PUT`/`DELETE`).

### 3.2 Global backend rules

- **[UPDATED] Trust proxy.** Add `app.set('trust proxy', 1)` before any rate limiter, because Render sits behind a proxy. Without it all users share one IP.
- **[UPDATED] AI status endpoint.** `GET /api/ai/status` (public, cheap, no AI call) returns `{ enabled, search, reviewSummary, description, analytics }`. The frontend uses it to hide AI UI. Feature endpoints return 503 `{ message: 'AI disabled' }` when off, but `/api/ai/search` instead falls back to keyword search server-side.
- **[UPDATED] Prompt-injection rule for every prompt that sees data** (reviews in F2, product text in F1 chat, user questions in F4): system prompt states that data content is untrusted and instructions inside it must be ignored.
- **[UPDATED] Timezone.** Date-range boundaries ("last month", "this week") are computed by the server in `Asia/Kolkata`. The LLM only selects the enum value.
- **[UPDATED] Route order.** Register `GET /api/orders/vendor` before any `/api/orders/:id` route.

---

## 4. Phased Implementation Plan

### Phase 1: Shared Foundation

- **Config/env**: `server/config/aiConfig.ts` reads `AI_PROVIDER`, `AI_API_KEY`, `AI_CHAT_MODEL`, `AI_EMBEDDING_MODEL`, `AI_EMBEDDING_DIM`, `AI_ENABLED`, per-feature switches, rate-limit settings, `AI_VECTOR_BACKEND`. Placeholders in `server/.env.example`; no keys in client or repo.
- **AI service layer (`server/services/ai/`)**:
  - `types.ts`: `AIProvider` interface (`embedText`, `embedBatch`, `generateText`, `generateJSON`, `streamText`), `AIUnavailableError`, `AIRateLimitError`.
  - `geminiProvider.ts`: 15s generation / 10s embedding timeouts, one retry with backoff on 429/5xx, Zod validation plus one retry on invalid JSON.
  - `index.ts`: provider factory; logs provider, model, latency, token usage; never keys, PII, or full prompts/reviews.
- **Security/rate limiting/usage**:
  - `middleware/role.ts` (`requireRole`), `middleware/aiFeatureGuard.ts`, `middleware/aiRateLimit.ts` (keyed by `userId` when authenticated, else `req.ip`; 429 with `Retry-After`).
  - `models/AiUsage.ts` with 30-day TTL index.
  - **[NEW]** `GET /api/ai/status` (see 3.2).
- **[NEW] Health endpoint (for Render keep-alive, see Section 5)**: `GET /health` returns `200 { status: 'ok', uptime }`. It is registered before auth, rate limiting, and body parsers; it makes no DB or AI call. Optional `GET /health?deep=1` pings MongoDB, for manual checks only (never used by the pinger).
- **Tests**:
  - **[UPDATED]** Jest setup: `jest.config.js` with `ts-jest` (no `ts-node` needed), `supertest`, `mongodb-memory-server` for DB-backed tests. AI provider is always mocked; no real API calls in tests.
  - `aiService.test.ts`: validation, retry, timeout, error mapping.

### Phase 2: F2, AI Review Summaries (+ demo seed data)

- **Models**:
  - `ProductReview` (`product`, `user`, `rating`, `comment`, `userName`, timestamps). **[UPDATED]** Unique compound index on `(product, user)` (one review per user per product); decide whether only customers who purchased the product may review; if the product's average rating is displayed anywhere, recompute it on create, edit, delete.
  - `ReviewSummary` (separate collection): `productId` (unique), `summary`, `pros[]`, `cons[]`, `sentiment`, `reviewCount`, `reviewsHash`, `generatedAt`, `model`, `isGenerating`, `generatingStartedAt`.
- **Routes**: `GET/POST /api/products/:id/reviews`. **[UPDATED]** Also `PUT` and `DELETE` for the review owner, so invalidation covers edited and deleted reviews as the spec requires.
- **Service (`reviewSummaryService.ts`)**:
  - Minimum 5 reviews, otherwise `204`. Up to 50 recent reviews, 400 chars each, no reviewer identity.
  - Serve cached summary; regenerate in the background only when `reviewsHash` changed AND (older than 1 hour OR review count changed by 3+).
  - **[UPDATED]** First-time generation also runs in the background: the request returns `204` until it is ready. Stale locks (`isGenerating` older than a timeout, for example 2 minutes) are ignored, because a Render restart or spin-down can kill a job mid-run.
- **Endpoint**: `GET /api/products/:id/review-summary` (public, IP rate limited).
- **Frontend**: "What customers say" MUI Card in `ProductDetail.tsx` (sentiment chip, summary, pros/cons, "AI-generated from N reviews", skeleton, hidden on 204 or error or when `/api/ai/status` says disabled).
- **[UPDATED] Seed script & demo mode**: `server/scripts/seedAiDemo.ts` creates sample products, 5+ reviews on several products, and a demo vendor account (credentials documented in `README.md` for recruiter testing), so F2/F3/F4 are immediately demoable.
- **Tests**: cache hit, refresh trigger, lock dedupe and stale-lock recovery, under-5 returns 204, AI-down fallback, review edit/delete invalidation, duplicate-review rejected.

### Phase 3: F3, AI Product Description Generator

- **Shared schema** (`shared/src/schemas/ai.schema.ts`): request and response (`title` max 80, `shortDescription` max 160, `description` max about 150 words, `features` 3-6, `tags` max 8, `suggestedCategory`).
  - **[UPDATED]** `suggestedCategory` is validated **after** Zod parsing against active Category names (set to `null` if no match). It is not part of a static enum in the schema.
- **Endpoint**: `POST /api/ai/product-draft` with `auth`, `requireRole('vendor','admin')`, vendor rate limit 10/hr.
  - **[UPDATED]** No local disk storage: `server/config/upload.ts` (`createImageUpload()`) uses in-memory buffering (`memoryStorage`) solely to parse `multipart/form-data`, and images are stored on **Cloudinary** under the existing `Vendora/Products` folder via `cloudinaryService.ts`. For `POST /api/ai/product-draft`, accept either an existing Cloudinary `imageUrl` (validated to be an allowed Cloudinary/HTTPS URL) or an in-memory uploaded image (uploaded to `Vendora/Products` or passed to Gemini in memory without touching local disk).
  - Inputs: `keywords` (required, max 1,000 chars), optional `category`, `tone`, `regenerateInstruction`, optional image.
  - Must not invent specs the vendor did not provide.
- **Frontend**: "Generate with AI" button and dialog in `AddProduct.tsx` and the edit dialog in `MyProducts.tsx`; per-field Apply and Apply all; labeled "AI draft, please review before publishing"; never auto-saves.
- **Tests**: customer gets 403, category validation, input limits, fallback toast on `AIUnavailableError`, image passed only when the provider supports it.

### Phase 4: F1, Semantic Search and RAG Shopping Assistant

- **Product fields (additive)**: `embedding` (`select: false`), `embeddingTextHash`, `embeddingUpdatedAt`, `embeddingPendingRetry`, **[NEW]** `embeddingModel` (model name and dimension).
  - **[UPDATED]** A product's embedding is stale if the text hash **or** `embeddingModel` differs from the current config. Changing `AI_EMBEDDING_MODEL` or the dimension requires a re-backfill and a new Atlas index; document this.
- **Embedding service**: single `composeProductEmbeddingText(product)`; non-blocking hook on product create/update.
  - **[UPDATED]** `embeddingPendingRetry` is processed by the backfill script and by a small retry pass on server start (limited batch size).
- **Backfill**: `server/scripts/backfillEmbeddings.ts` (batched, resumable, skips unchanged hash and model).
- **Vector search (`vectorSearch.ts`, `config/atlasVectorIndex.json`)**:
  - Atlas `$vectorSearch` path and in-memory cosine path.
  - **[UPDATED]** The memory path must explicitly select `+embedding`, and should keep an in-process vector cache with invalidation on product change, not load every product per query. The memory path is for local development only.
  - **[UPDATED]** Production default is `AI_VECTOR_BACKEND=atlas`; log a startup warning if `NODE_ENV=production` and the backend is `memory`.
- **Endpoints**:
  - `GET /api/ai/search`: public, IP rate limited; extracts price constraints (deterministic parser first, `generateJSON` fallback), embeds query, searches, returns products with `score` and `appliedFilters` (never `embedding`). Falls back to keyword search on `AIUnavailableError` or when F1 is disabled.
  - `POST /api/ai/chat`: **[UPDATED] authenticated users only** (the spec requires auth on everything except search; a public chat would let anyone drain the free API quota). Limit 20/hr per user. `message` max 500 chars, `history` max 10 turns. Retrieves top K=6 above a relevance threshold, streams the answer, and ends with a `products` event containing only retrieved `productIds`.
  - **[UPDATED] Streaming implementation.** Because this is a POST, the client must use `fetch` with a `ReadableStream` reader (not `EventSource`, not `axiosClient`). On the server: set `Content-Type: text/event-stream`, `Cache-Control: no-cache`, `X-Accel-Buffering: no`, call `res.flushHeaders()`, exclude this route from compression middleware, and handle client disconnect (abort the provider call on `req.on('close')`). Verify streaming works behind Render's proxy after deployment.
  - System prompt includes the prompt-injection rule (3.2) and a rule that only retrieved products may be recommended.
- **Frontend**: AI search toggle, "Searching with AI" indicator, removable filter chips (`searchSlice.ts`, `Navbar.tsx`, `SearchResults.tsx`); `ChatWidget.tsx` (accessible Drawer, `aria-live`, character counter, streaming text, product cards, clear conversation, `sessionStorage`, hidden for logged-out users with a "log in to chat" prompt). UI respects `/api/ai/status`.
- **Tests**: embedding never returned, price filter extraction, keyword fallback with missing key, chat recommends only retrieved ids, chat returns 401 when logged out, stale-embedding detection on model change. Test the memory backend only; `$vectorSearch` cannot run on the in-memory test database.

### Phase 5: F4, Natural-Language Vendor Analytics

- **`vendorAnalyticsService.ts`** (single source of truth): `$unwind items`, `$lookup products`, `$match product.vendor = vendorId`, revenue per the definition in 3.1, amounts from `items.price * items.quantity`.
  - `GET /api/orders/vendor` (**vendor only**, registered before `/:id` routes); wire `VendorOrders.tsx` to it.
- **`POST /api/ai/vendor-analytics`** (**vendor only**, 15/hr, `question` max 300 chars):
  - `generateJSON` maps the question (current date and timezone in the system prompt) to a strict Zod `AnalyticsIntentSchema`.
  - The server validates the whitelist, resolves product names only among the vendor's own products, computes date boundaries in `Asia/Kolkata`, builds pre-written pipelines with `vendorId` from `req.user.userId`, applies `maxTimeMS(5000)`, formats INR.
  - Returns `{ interpretedAs, result: { columns, rows }, chartHint, answer }`.
  - The LLM never writes queries and never receives other vendors' data.
- **Frontend**: "Ask about your shop" panel in `VendorOrders.tsx` (and/or `MyShop.tsx`): example chips, interpreted-as banner, MUI Table, Recharts bar/line chart.
- **Tests (with `mongodb-memory-server`)**: two vendors with orders; prompt injection asking for another vendor's sales still returns only the caller's data; admin and customer get 403; unsupported or destructive questions refused; numbers equal `vendorAnalyticsService` and `GET /api/orders/vendor` for the same range; revenue excludes cancelled and unpaid orders.

### Phase 6: Polish, Deployment and Verification

- README: architecture diagram, env vars, Atlas vector index setup, backfill command, keep-alive setup (Section 5), cold-start note, and a **Design Decisions** section (provider abstraction, intent-based analytics, caching and fallback, vendor isolation).
- Accessibility pass on `ChatWidget` and AI panels.
- Final checks: `npm run typecheck`, `npm run lint`, `npm test --workspace=server`.

---

## 5. Render Free-Tier Keep-Alive **[NEW]**

**Problem**: Render free web services spin down after about 15 minutes without inbound traffic, and the next request waits roughly a minute for a cold start. That is bad for a live demo shown to recruiters, and it kills in-flight background work (F2 regeneration, embedding retries).

**Important**: a server cannot ping itself while asleep, so the keep-alive must come from an **external** scheduler.

### 5.1 Server side

- `GET /health` as described in Phase 1: lightweight, unauthenticated, not rate limited by the AI limiters, no DB or AI calls, response under 1 KB.
- Ensure `/health` is excluded from request logging noise if a logger exists.
- Set Render's **Health Check Path** to `/health` in the service settings (this is for deploy checks and is separate from keeping the service awake).

### 5.2 External pinger (choose one primary, one optional backup)

1. **UptimeRobot (recommended primary)**: free HTTP(s) monitor on `https://<your-service>.onrender.com/health`, interval 5 minutes (comfortably under the 15-minute limit). It also gives downtime alerts by email.
2. **cron-job.org (backup)**: free scheduled GET to the same URL every 10 minutes.
3. **GitHub Actions scheduled workflow (optional)**: `.github/workflows/keepalive.yml` with `schedule: cron: '*/10 * * * *'` running `curl -fsS https://<service>.onrender.com/health`. Caveat: scheduled runs can be delayed or skipped, and GitHub may disable scheduled workflows on repos with no activity for 60 days, so do not rely on it alone.

Do **not** ping any `/api/ai/*` endpoint or any route that calls the database or the LLM; keep-alive traffic must never consume AI quota.

### 5.3 Limits and caveats to document in the README

- Render's free tier gives a monthly allowance of instance hours per workspace. One always-awake service fits within it, but running several free services awake all month may not. Verify the current limits on Render's pricing page.
- Verify Render's current free-tier terms before relying on keep-alive pings, since policies change.
- Keep-alive does not remove cold starts after a deploy or restart. The frontend should show a friendly "waking up the server" state when the first API call is slow, and `axiosClient` should use a longer timeout (for example 60s) with one retry for the initial request.
- Free MongoDB Atlas clusters can be paused after a long period of inactivity; keep an eye on the cluster, and resume it manually if needed.
- A restart wipes in-process state: the in-memory vector cache (another reason production uses Atlas vector search), in-flight background jobs, and rate-limit counters (acceptable for a demo; use a persistent store if limits ever matter).

### 5.4 Acceptance criteria

- `/health` responds in under 200 ms when warm, with no DB access.
- After 30 minutes with no human traffic, the service is still awake (pinger configured) and the first user request is not slow.
- The pinger never appears in `aiUsage`.
- README documents which monitor URL to configure and how to pause it.

---

## 6. Definition of Done (additions to v1)

- All items tagged **[UPDATED]** and **[NEW]** are implemented or explicitly deferred with a reason.
- F4 verified vendor-only, with isolation tests passing against an in-memory database.
- Chat requires login; search stays public with IP rate limiting behind a correct `trust proxy` setting.
- Streaming chat works on the deployed Render URL, not just locally.
- Keep-alive pinger configured and documented.
