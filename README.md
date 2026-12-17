# Vendora — Multi-Vendor E-Commerce Marketplace

A full-stack multi-vendor e-commerce platform built with the **MERN** stack (**MongoDB**, **Express**, **React**, **Node.js**), **Material UI v6**, **Razorpay** (INR checkout), and **Cloudinary** media storage — connecting customers and independent vendors in a responsive, modern storefront.

---

## Architecture

```text
Vendora/
├── client/                     # React 18 + Material UI v6 frontend
│   ├── public/                 # Static assets & HTML shell
│   └── src/
│       ├── api/                # Centralized Axios client & auth interceptors
│       ├── app/                # Lazy-loaded route definitions (AppRoutes.js)
│       ├── components/         # Navbar, Footer, Cart drawer, Cards, Common UI
│       ├── context/            # AuthContext, CartContext, SearchContext
│       ├── hooks/              # Responsive breakpoint hooks
│       ├── pages/              # Storefront, Auth, Checkout, Orders, Vendor Dashboard
│       ├── theme/              # Modular MUI palette, typography & component overrides
│       └── utils/              # INR currency formatter & media URL resolver
└── server/                     # Node.js + Express + Mongoose REST API
    ├── config/                 # MongoDB connection & Multer memory-storage config
    ├── controllers/            # Route controller handlers
    ├── middleware/             # JWT auth, admin guard, asyncHandler, errorHandler
    ├── models/                 # User, Shop, Product, Cart, Order, Category, Banner, ShopRating
    ├── routes/                 # Modular Express routers (/api/*)
    ├── scripts/                # Database seed & reset utilities
    ├── services/               # Cloudinary upload/delete & Razorpay verification
    └── server.js               # Express application entry point
```

---

## Tech Stack

- **Frontend:** React 18, React Router v7, Material UI (`@mui/material` v6, `@mui/icons-material`), Axios
- **Backend:** Node.js, Express 4, Mongoose 8, `jsonwebtoken`, `bcryptjs`, Multer (in-memory uploads), Nodemailer, Compression, CORS
- **Database:** MongoDB Atlas
- **Payments:** Razorpay (`razorpay`) with server-side HMAC-SHA256 signature verification
- **Media CDN:** Cloudinary (`Vendora/Banners`, `Vendora/Categories`, `Vendora/Shops`, `Vendora/Products`)

---

## Features

### Customer Storefront
- **Home & Discovery:** Hero banner slider, category showcase, new arrivals, and featured products.
- **Catalog, Search & Quick View:** Category filtering, multi-entity search (products, shops, categories), product quick-view modal, and full product detail pages with reviews.
- **Persistent Cart & Checkout:** Slide-out shopping cart drawer, shipping address checkout, **Razorpay** online payments (UPI, Cards, NetBanking, Wallets), and **Cash on Delivery (COD)**.
- **Order History & Profile:** Real-time order tracking (`/orders`) with payment and fulfillment status badges, plus user profile management.

### Vendor Portal
- **Shop Management:** Create, customize, and manage a vendor storefront (`/create-shop`, `/my-shop`, `/edit-shop/:shopId`) with shop logo uploads to Cloudinary and social links.
- **Product Inventory:** Add, edit, toggle active/inactive status, and delete products (`/my-products`, `/add-product`) with automatic Cloudinary image management.
- **Order Fulfillment:** View incoming orders (`/vendor/orders`), filter by status, and update fulfillment stages (`pending`, `processing`, `shipped`, `delivered`, `cancelled`).

---

## REST API Overview (`/api`)

| Group | Endpoints |
| :--- | :--- |
| **Home** | `GET /api/home` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Users** | `GET /api/users/profile`, `PUT /api/users/profile` |
| **Categories** | `GET /api/categories`, `GET /api/categories/:id` |
| **Products** | `GET /api/products`, `GET /api/products/latest/products`, `GET /api/products/:id`, `GET /api/products/vendor/products`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` |
| **Shops** | `GET /api/shops`, `GET /api/shops/my-shop`, `GET /api/shops/:id`, `POST /api/shops`, `PUT /api/shops/:id`, `DELETE /api/shops/:id`, `POST /api/shops/:id/ratings` |
| **Search** | `GET /api/search` |
| **Cart** | `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/update/:productId`, `DELETE /api/cart/remove/:productId`, `DELETE /api/cart/empty` |
| **Orders** | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/status`, `PUT /api/orders/:id/cancel` |
| **Payment** | `POST /api/payment/create-order`, `POST /api/payment/verify`, `POST /api/payment/webhook`, `GET /api/payment/payment-methods` |
| **Contact** | `POST /api/contact` |

---

## Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/JyotDhamelia/Vendora.git
cd Vendora
```

### 2. Configure & Start Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
```

Fill in `server/.env` with your credentials:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Random secret key for signing JWT tokens
- `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_RECIPIENT` — SMTP / Gmail App Password for password reset & contact emails
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — Razorpay API keys (`RAZORPAY_WEBHOOK_SECRET` optional for local dev)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials

Start the backend server (runs on `http://localhost:5000`):
```bash
npm run dev
```

### 3. Seed Sample Data (Optional)
Populate MongoDB with sample banners, categories, shops, vendors, a customer account, and INR-priced products (uploads media into `Vendora/` subfolders on Cloudinary):
```bash
node scripts/seedCloudinaryData.js
```

To clear all collections:
```bash
node scripts/clearDatabase.js
```

**Seeded Demo Credentials:**
- **Customer:** `customer@vendora.in` / `Customer@123`
- **Vendors:** `vendor1@vendora.in`, `vendor2@vendora.in`, `vendor3@vendora.in` / `Vendor@123`

### 4. Configure & Start Frontend (`client/`)
```bash
cd ../client
npm install
cp .env.example .env
npm start
```
Runs at `http://localhost:3000`.

---

## Available Scripts

| Scope | Command | Description |
| :--- | :--- | :--- |
| `server/` | `npm run dev` | Start Express server with `nodemon` |
| `server/` | `npm start` | Start Express server with `node` |
| `server/` | `npm test` | Run Jest test suite |
| `client/` | `npm start` | Start React development server |
| `client/` | `npm run build` | Build optimized production bundle |
| `client/` | `npm test` | Run React test runner |


---

## AI Features Integration

Vendora integrates four optional, failure-tolerant AI features powered by a provider-abstracted backend layer (`server/services/ai/`):

1. **F1 — Semantic Product Search & RAG Shopping Assistant**
   - `GET /api/ai/search` embeds natural-language queries (extracting price constraints like `"under 2000"`) and ranks active products via vector search, falling back to keyword search if AI is unavailable.
   - `POST /api/ai/chat` (authenticated) retrieves top matching products and streams grounded recommendations via Server-Sent Events (`ChatWidget.tsx`) with clickable product cards.
2. **F2 — AI Review Summaries**
   - `GET /api/products/:id/review-summary` summarizes up to 50 recent product reviews into `summary`, `pros[]`, `cons[]`, and `sentiment`, cached in MongoDB (`ReviewSummary`) with background invalidation.
3. **F3 — AI Product Description Generator (Vendors)**
   - `POST /api/ai/product-draft` generates structured product copy (`title`, `shortDescription`, `description`, `features[]`, `tags[]`, `suggestedCategory`) from keywords and an optional image, populating form fields as an editable draft.
4. **F4 — Natural-Language Vendor Analytics (Vendors)**
   - `POST /api/ai/vendor-analytics` converts a vendor's question into a whitelisted JSON intent, builds a server-side MongoDB aggregation strictly scoped to `req.user.userId`, and renders a table + Recharts chart in `VendorOrders.tsx`.

### Architecture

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

### AI Environment Variables

Configure these in `server/.env` (see `server/.env.example` for defaults):

- `AI_ENABLED=true` (master switch; when `false`, AI UI hides and endpoints return `503`)
- `AI_PROVIDER=gemini`
- `AI_API_KEY=<your_gemini_api_key>`
- `AI_CHAT_MODEL=gemini-2.5-flash`
- `AI_EMBEDDING_MODEL=text-embedding-004`
- `AI_EMBEDDING_DIM=768`
- `AI_VECTOR_BACKEND=memory` (`atlas` in production, `memory` for local development)
- Feature toggles: `AI_SEARCH_ENABLED`, `AI_REVIEW_SUMMARY_ENABLED`, `AI_DESCRIPTION_ENABLED`, `AI_ANALYTICS_ENABLED`

### Atlas Vector Index & Embedding Backfill

1. In MongoDB Atlas, create a Vector Search index named `product_embedding_index` on the `products` collection using `server/config/atlasVectorIndex.json`.
2. Run the resumable backfill script from `server/`:
   ```bash
   npx tsx scripts/backfillEmbeddings.ts
   ```
   *(If you change `AI_EMBEDDING_MODEL` or `AI_EMBEDDING_DIM`, update the Atlas index dimension and re-run the backfill.)*

### Demo Seed & Running Tests

```bash
# Seed demo vendor, products, reviews, and orders
npx tsx server/scripts/seedAiDemo.ts

# Run backend Jest suite (uses mocked AI provider + mongodb-memory-server)
npm test --workspace=server

# Typecheck & lint
npm run typecheck
npm run lint
```

- **Demo Vendor**: `vendor.demo@vendora.local` / `DemoVendor@123`
- **Demo Customer**: `aarav.demo@vendora.local` / `DemoUser@123`

### Render Free-Tier Keep-Alive

- `GET /health` returns `200 { status: "ok", uptime }` with zero DB or AI calls.
- Configure an external pinger (e.g., UptimeRobot every 5 minutes) against `https://<your-service>.onrender.com/health` to prevent free-tier spin-down. Never ping `/api/ai/*` endpoints.

### Design Decisions

- **Provider Abstraction (`AIProvider`)**: Isolates `@google/genai` inside `server/services/ai/geminiProvider.ts` with centralized timeouts, retries, Zod validation, and `AIUnavailableError` so routes degrade gracefully and switching providers touches only one folder.
- **Intent-Based Vendor Analytics**: The LLM never writes raw MongoDB queries; it emits a strict Zod-validated `AnalyticsIntent`, and the server injects `vendorId` from the verified JWT into pre-built aggregation templates with `maxTimeMS(5000)`.
- **Caching & Fallbacks**: Review summaries and product embeddings are cached in MongoDB with hash-based invalidation; every feature has a non-AI fallback (keyword search, hidden summary block, manual product form, standard order table).
