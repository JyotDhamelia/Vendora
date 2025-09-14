# Vendora - Multivendor E-commerce Platform

A full-stack e-commerce platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js) that supports multiple vendors and customers.

## Project Structure

```
vendora/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/    # Reusable components
│       ├── pages/         # Page components
│       ├── context/       # React context
│       ├── utils/         # Utility functions
│       └── assets/        # Images, icons, etc.
├── server/                 # Node.js backend
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   └── middleware/      # Custom middleware
└── package.json
```

## Performance Optimizations

The application has been optimized for faster loading and better performance:

### Client-side Optimizations:

- Implemented image lazy loading and preloading for banner sliders
- Added memoization to prevent unnecessary re-renders
- Optimized context providers with useMemo and useCallback
- Implemented client-side API response caching
- Removed React.StrictMode to prevent double-rendering
- Added skeleton loaders during image loading
- Used width/height parameters for images to reduce file size
- Implemented debouncing for repeated operations

### Server-side Optimizations:

- Added compression middleware to reduce response size
- Implemented proper caching headers for static assets
- Conditional logging based on environment
- Optimized static file serving with cache control

These optimizations significantly improve the application's loading speed and overall performance without removing any functionality.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Setup Instructions

1. Clone the repository
2. Install dependencies:

   ```bash
   # Install backend dependencies
   cd server
   npm install

   # Install frontend dependencies
   cd ../client
   npm install
   ```

3. Set up MongoDB:

   - Install MongoDB on your system
   - Create a database named "vendora"
   - The application will connect to: mongodb://localhost:27017/vendora

4. Create a .env file in the server directory with the following variables:

   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/vendora
   JWT_SECRET=your_jwt_secret
   ```

5. Start the development servers:

   ```bash
   # Start backend server
   cd server
   npm run dev

   # Start frontend server
   cd ../client
   npm start
   ```

## Features

### Customer Features

- User registration and authentication
- Product browsing and search
- Shopping cart management
- Order placement and tracking
- Payment integration
- Profile management

### Vendor Features

- Vendor registration and authentication
- Shop management
- Product management
- Order management
- Sales and earnings tracking
- Payment processing

## Technologies Used

- Frontend:

  - React.js
  - Redux Toolkit
  - Material-UI
  - Axios

- Backend:
  - Node.js
  - Express.js
  - MongoDB
  - Mongoose
  - JWT Authentication
  - Stripe Payment Integration
