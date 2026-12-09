# Vendora

A full-stack multi-vendor e-commerce marketplace built with the **MERN** stack (**MongoDB**, **Express**, **React**, **Node.js**), **Material UI v6**, **Razorpay** (INR checkout), and **Cloudinary** image storage.

---

## Features

- **Customer Storefront:** Browse featured products, new arrivals, categories, and vendor shops; search across products, shops, and categories; quick-view modal and full product detail pages.
- **Cart & Checkout:** Persistent shopping cart, Cash on Delivery (COD), and **Razorpay** online payments (UPI, Cards, NetBanking, Wallets) with server-side HMAC-SHA256 signature verification.
- **Order Tracking:** Customer order history (`/orders`) and vendor order fulfillment (`/vendor/orders`) with status filtering.
- **Vendor Portal:** Create and manage a shop (`/my-shop`, `/create-shop`, `/edit-shop/:shopId`), add/edit/toggle/delete products (`/my-products`, `/add-product`), and upload shop logos and product images directly to **Cloudinary**.
- **Responsive Design:** Adaptive layouts across mobile, tablet, laptop, MacBook, and desktop viewports with a mobile navigation drawer and lazy-loaded routes.

---

## Tech Stack

- **Frontend:** React 18, React Router v7, Material UI (`@mui/material` v6), Axios
- **Backend:** Node.js, Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, Multer (memory storage), Nodemailer
- **Payments:** Razorpay (`razorpay`)
- **Media Storage:** Cloudinary (`cloudinary`)
- **Database:** MongoDB Atlas

---

## Project Structure

```text
Vendora/
├── client/
│   ├── public/
│   └── src/
│       ├── api/            # Centralized Axios client (axiosClient.js)
│       ├── app/            # Lazy-loaded route definitions (AppRoutes.js)
│       ├── components/     # Layout, navigation, cart, product/shop cards, common UI
│       ├── context/        # AuthContext, CartContext, SearchContext
│       ├── hooks/          # useResponsive
│       ├── pages/          # Storefront, auth, checkout, orders, and vendor pages
│       ├── theme/          # Modular MUI palette, typography, and component overrides
│       └── utils/          # formatCurrency (INR), mediaUrl
└── server/
    ├── config/             # db.js, upload.js (multer memoryStorage)
    ├── controllers/        # contactController, homeController
    ├── middleware/         # auth, admin, asyncHandler, errorHandler
    ├── models/             # User, Shop, Product, Cart, Order, Category, Banner, ShopRating
    ├── routes/             # auth, cart, categories, contact, homeRoutes, order, payment, products, search, shops, users
    ├── scripts/            # clearDatabase.js, seedCloudinaryData.js
    ├── services/           # cloudinaryService.js, razorpayService.js
    └── server.js           # Express app entry point
```

---

## Getting Started

### 1. Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB Atlas cluster (or local MongoDB)
- Razorpay account (Test Mode keys work without KYC)
- Cloudinary account

### 2. Install Dependencies
```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 3. Configure Environment Variables

Copy the example files and fill in your credentials:

- **`server/.env`** (from `server/.env.example`):
  ```env
  PORT=5000
  MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/vendora?retryWrites=true&w=majority
  JWT_SECRET=your_jwt_secret_key
  NODE_ENV=development

  EMAIL_SERVICE=gmail
  EMAIL_USER=your_email@example.com
  EMAIL_PASS=your_google_app_password
  EMAIL_RECIPIENT=support@yourdomain.com

  RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxxxxxxx
  RAZORPAY_KEY_SECRET=your_razorpay_key_secret
  RAZORPAY_WEBHOOK_SECRET=

  CLOUDINARY_CLOUD_NAME=your_cloud_name
  CLOUDINARY_API_KEY=your_cloudinary_api_key
  CLOUDINARY_API_SECRET=your_cloudinary_api_secret

  CLIENT_URL=http://localhost:3000
  ```

- **`client/.env`** (from `client/.env.example`):
  ```env
  REACT_APP_API_URL=http://localhost:5000
  REACT_APP_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxxxxxxx
  ```

### 4. Seed Sample Data (Optional)
Populate MongoDB with sample banners, categories, shops, vendors, a customer account, and INR-priced products (uploads images to `Vendora/` subfolders on Cloudinary):
```bash
node server/scripts/seedCloudinaryData.js
```

To wipe all collections cleanly:
```bash
node server/scripts/clearDatabase.js
```

#### Demo Accounts (from `seedCloudinaryData.js`)
- **Customer:** `customer@vendora.in` / `Customer@123`
- **Vendors:** `vendor1@vendora.in`, `vendor2@vendora.in`, `vendor3@vendora.in` / `Vendor@123`

### 5. Run the Application

In **Terminal 1** (Backend on `http://localhost:5000`):
```bash
cd server
npm run dev
```

In **Terminal 2** (Frontend on `http://localhost:3000`):
```bash
cd client
npm start
```

---

## Available Scripts

### Server (`server/`)
- `npm run dev` — Start Express server with `nodemon`
- `npm start` — Start Express server with `node`
- `npm test` — Run Jest tests

### Client (`client/`)
- `npm start` — Start React development server
- `npm run build` — Build production bundle
- `npm test` — Run React test runner
