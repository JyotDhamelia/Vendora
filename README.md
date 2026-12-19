# Vendora — AI-Powered Multi-Vendor Marketplace

A full-stack **TypeScript** multi-vendor e-commerce monorepo (`@vendora/shared`, `client`, `server`) built with **MongoDB Atlas** (including **Atlas Vector Search**), **Express**, **React 18**, **Material UI v6**, **Redux Toolkit**, **TanStack Query**, **Gemini AI**, **Razorpay** (INR checkout), and **Cloudinary**.

---

## Monorepo Architecture

```text
Vendora/
├── .github/                    # PR template & GitHub Actions CI workflow
├── shared/                     # @vendora/shared: Zod schemas & shared TypeScript types
│   └── src/
│       ├── schemas/            # Auth, Cart, Contact, Order, Payment, Product, Shop, User, AI
│       └── types/              # Shared API & entity interfaces
├── client/                     # React 18 + TypeScript + MUI v6 storefront & vendor portal
│   ├── public/                 # Branded SVG/ICO/PNG favicons & manifest
│   └── src/
│       ├── api/                # Axios client & JWT interceptors
│       ├── app/                # Route definitions (AppRoutes.tsx)
│       ├── components/         # Navbar, Cart, BannerSlider, SmoothImage, PageHeader, ChatWidget
│       ├── hooks/              # useAIStatus, useResponsive
│       ├── lib/                # TanStack Query client configuration
│       ├── pages/              # Storefront, Auth, Checkout, Orders, Vendor Dashboard
│       ├── store/              # Redux Toolkit store & slices (auth, cart, search)
│       ├── theme/              # MUI v6 palette, typography & component overrides
│       └── utils/              # INR currency formatter, media URLs, Zod form validation
├── server/                     # Node.js + Express + TypeScript + Mongoose REST API
│   ├── __tests__/              # Jest + Supertest + mongodb-memory-server test suite
│   ├── config/                 # MongoDB, Multer, AI config & Atlas Vector Index definition
│   ├── controllers/            # Route controller handlers
│   ├── middleware/             # JWT auth, role guard, Zod validation, AI rate limiters
│   ├── models/                 # Mongoose schemas (User, Shop, Product, Order, AI cache/usage)
│   ├── routes/                 # Modular Express routers (/api/* & /health)
│   ├── scripts/                # Cloudinary seed, DB reset & embedding backfill scripts
│   ├── services/               # Cloudinary, Razorpay, vendor analytics & Gemini AI services
│   ├── app.ts                  # Express app factory & request logging
│   └── server.ts               # Server entry point & production /health keep-alive
├── justfile                    # Unified dev, build, lint, typecheck & format commands
├── vercel.json                 # Vercel build & SPA rewrite configuration
└── package.json                # npm workspaces root configuration
```

---

## Tech Stack

- **Shared:** TypeScript, Zod (`3.24.2`)
- **Frontend:** React 18, TypeScript, React Router v7, Material UI (`@mui/material` v6), Redux Toolkit, TanStack Query (`@tanstack/react-query`), Embla Carousel, Framer Motion, Recharts, Axios
- **Backend:** Node.js, Express 4, TypeScript (`tsx`), Mongoose 8, `jsonwebtoken`, `bcryptjs`, Multer, Nodemailer, Compression, CORS
- **AI & Search:** Google Gemini (`@google/genai`, `gemini-2.5-flash` + `gemini-embedding-001` @ 768 dims), MongoDB Atlas Vector Search (`$vectorSearch` with in-memory fallback)
- **Payments & Media:** Razorpay (INR checkout + HMAC-SHA256 verification), Cloudinary CDN
- **Tooling & CI:** npm workspaces, `just`, ESLint, Prettier, Jest, GitHub Actions

---

## Features

### Customer Storefront
- **Smooth Discovery UX:** Embla-powered hero carousel, layout-matched loading skeletons, `SmoothImage` fade-in placeholders, cached navigation via TanStack Query, and instant Quick View modals.
- **Catalog, Search & Filtering:** Category filtering, multi-entity search across products, shops, and categories, plus **AI Semantic Search** (with natural-language price & category extraction).
- **AI Shopping Assistant (`ChatWidget`):** Authenticated RAG assistant streaming grounded product recommendations over Server-Sent Events (SSE) with clickable product cards.
- **Product & Shop Details:** Customer ratings, written reviews, and **AI Review Summaries** (pros, cons, sentiment) cached in MongoDB.
- **Cart & Checkout:** Slide-out cart drawer, Razorpay online payments (UPI, Cards, NetBanking, Wallets), Cash on Delivery (COD), and order tracking (`/orders`).

### Vendor Portal
- **Shop Dashboard (`/my-shop`):** Create, edit, and manage storefronts with Cloudinary logo uploads, social links, and customer reviews.
- **Inventory & AI Copy (`/my-products`, `/add-product`):** Add, edit, toggle active/inactive status, delete products, and generate editable product drafts with **AI Product Description Generator** from keywords and an optional image.
- **Orders & AI Analytics (`/vendor/orders`):** Filter and update fulfillment status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`) and ask natural-language analytics questions rendered as tables and Recharts visualizations.

---

## AI Architecture

```mermaid
flowchart LR
  UI["React + MUI Client"] -->|"GET /api/ai/search & SSE /api/ai/chat"| AI["AI Routes (JWT + Role + Rate Limit)"]
  UI -->|"POST /api/ai/product-draft & vendor-analytics"| AI
  UI -->|"GET /api/products/:id/review-summary"| Prod["Product Routes"]
  AI --> Provider["AIProvider (GeminiProvider)"]
  Prod --> Provider
  AI --> Vec["vectorSearch (Atlas or Memory)"]
  AI --> Analytics["vendorAnalyticsService (MongoDB Aggregation)"]
  Prod --> Cache["MongoDB ReviewSummary Cache"]
```

- **Provider Abstraction:** Isolates `@google/genai` inside `server/services/ai/geminiProvider.ts` with timeouts, Zod validation, and graceful `AIUnavailableError` fallbacks.
- **Safe Vendor Analytics:** The LLM emits a strict Zod-validated `AnalyticsIntent`; the server injects `vendorId` from the verified JWT into pre-built MongoDB aggregations (`maxTimeMS(5000)`).
- **Feature Toggles:** Controlled server-side via `AI_ENABLED` and per-feature flags (`AI_SEARCH_ENABLED`, `AI_REVIEW_SUMMARY_ENABLED`, `AI_DESCRIPTION_ENABLED`, `AI_ANALYTICS_ENABLED`).

---

## Local Development Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/JyotDhamelia/Vendora.git
cd Vendora
npm install --legacy-peer-deps
npm run build:shared
```

### 2. Configure Environment Variables
Copy the example env files and fill in your credentials:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Key `server/.env` variables:
- `MONGODB_URI` — MongoDB Atlas URI (use a dev database like `/vendora-dev` locally)
- `JWT_SECRET` — Secret for signing JWTs
- `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_RECIPIENT` — SMTP / Gmail App Password
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — Razorpay API keys
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials
- `AI_ENABLED=true`, `AI_API_KEY`, `AI_CHAT_MODEL=gemini-2.5-flash`, `AI_EMBEDDING_MODEL=gemini-embedding-001`, `AI_EMBEDDING_DIM=768`, `AI_VECTOR_BACKEND=atlas` (or `memory` without Atlas Vector Search)

### 3. Atlas Vector Search Index & Seed Data (Optional)
1. In MongoDB Atlas, create a **Vector Search** index named `product_embedding_index` on the `products` collection using [server/config/atlasVectorIndex.json](file:///e:/Github%20Projects/Vendora/server/config/atlasVectorIndex.json).
2. Seed sample data & backfill product embeddings:
   ```bash
   cd server
   npx tsx scripts/seedCloudinaryData.ts
   npx tsx scripts/backfillEmbeddings.ts
   ```

**Seeded Demo Credentials:**
- **Customer:** `customer@vendora.in` / `Customer@123`
- **Vendors:** `vendor1@vendora.in`, `vendor2@vendora.in`, `vendor3@vendora.in` / `Vendor@123`

### 4. Start Frontend & Backend
Using `just` (recommended):
```bash
just dev
```
Or with npm:
```bash
npm run dev
```
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000` (`GET /health`)

---

## Available Commands

| Command (`just` / `npm`) | Description |
| :--- | :--- |
| `just dev` / `npm run dev` | Run `server` and `client` concurrently |
| `just build` / `npm run build` | Build `shared`, `server`, and `client` |
| `just typecheck` / `npm run typecheck` | Typecheck all three workspaces |
| `just lint` / `npm run lint` | Run ESLint on `client` |
| `just format` / `npm run format` | Format `shared`, `server`, and `client` with Prettier |
| `just format-check` / `npm run format-check` | Verify Prettier formatting (enforced in CI) |
| `npm test --workspace=server` | Run backend Jest test suite |

---

## Deployment (Free Tier)

- **Database:** MongoDB Atlas M0 with `product_embedding_index` on `products`.
- **Backend (Render Web Service):**
  - Build Command: `npm install --legacy-peer-deps --include=dev && npm run build:shared && npm run build:server`
  - Start Command: `npm start --workspace=server`
  - Health Check Path: `/health` (`NODE_ENV=production` enables the built-in 5-minute keep-alive ping, optionally paired with UptimeRobot).
- **Frontend (Vercel):**
  - Configured via [vercel.json](file:///e:/Github%20Projects/Vendora/vercel.json) (`outputDirectory: client/build` + SPA rewrites).
  - Set `REACT_APP_API_URL` to your Render backend URL and redeploy.
