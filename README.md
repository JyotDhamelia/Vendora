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
