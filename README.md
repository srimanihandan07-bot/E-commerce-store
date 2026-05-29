# Smart E-Commerce Store 🛍️⚡

A premium, production-ready, full-stack E-Commerce Web Application built with **React, TypeScript, Tailwind CSS v4, Vercel Serverless Functions, and Supabase (Postgres)**. This app features real persistent data fetching, secure email/password and Google authentication, role-based access control (RBAC), and a premium card-based UI with beautiful animations.

---

## 🚀 Features

### 1. Secure Authentication & RBAC
- **Email & Password Authentication**: Secure registration and login via Supabase Auth.
- **Google OAuth**: Fast login with a secure pop-up flow and postMessage cross-tab session syncing.
- **Role-Based Access Control (RBAC)**: Custom profiles table automatically syncs roles (`user` vs `admin`). Special routes and action buttons are guarded.

### 2. Premium E-Commerce Experience
- **Interactive Shop Catalog**: Search, category filters, price range sliders, and sorting (Latest, Price: Low-to-High, Price: High-to-Low, Top Rated).
- **Product Details & Live Reviews**: Detailed specifications, stock status alerts, and rating averages that update dynamically when users leave reviews.
- **Persistent Multi-State Cart**: Interactive cart that works for guest users (backed by LocalStorage) and automatically syncs with the database upon login.
- **Frictionless Checkout**: Multi-step checkout flow with detailed address validation, order summaries (including tax and shipping calculations), and support for Cash on Delivery (COD) or sandbox credit card payments.

### 3. Order Tracking System
- **Real-Time Timelines**: Visual progress tracking (Pending ➔ Processing ➔ Shipped ➔ Delivered) for every order.
- **Fulfillment Panel**: Admin dashboard dropdowns that update order statuses in real-time.

### 4. Admin Control Center & Visual Analytics
- **Inventory Management**: Add, edit, or delete products with custom image URLs, price, and stock counts.
- **Order Management**: View and modify all orders in the system.
- **Visual Analytics**: Interactive, responsive CSS-based charts displaying **Sales by Category** and **Order Status Distributions** without relying on bulky external libraries.

---

## 📂 Project Folder Structure

```
smart-ecommerce-store/
├── api/                        # Vercel Serverless API Routes (Backend)
│   ├── _supabase.js            # Pre-configured, resilient Supabase client
│   ├── _wake.js                # Database wake-up trigger
│   ├── admin-stats.js          # Admin dashboard analytics
│   ├── cart.js                 # Cart operations (CRUD)
│   ├── orders.js               # Order placement & fulfillment
│   ├── products.js             # Product catalog & admin inventory
│   ├── profile.js              # Profile retrieval & updates
│   ├── reviews.js              # Product review submissions
│   └── wishlist.js             # Wishlist toggles
├── public/                     # Static assets
│   └── favicon.svg             # Custom smart store icon
├── src/                        # Frontend source code
│   ├── components/             # Reusable UI elements
│   │   ├── Header.tsx          # Navigation bar with badges & user menus
│   │   └── Footer.tsx          # Informative multi-column footer
│   ├── context/                # Global State Providers
│   │   ├── AuthContext.tsx     # Session & Profile management
│   │   ├── CartContext.tsx     # Guest & User cart operations
│   │   ├── WishlistContext.tsx # Wishlist persistence
│   │   └── ToastContext.tsx    # Animated popup notifications
│   ├── lib/                    # Core integrations
│   │   ├── supabase.ts         # Shared Supabase client
│   │   └── googleAuth.ts       # Google OAuth proxy setup
│   ├── pages/                  # Route-level views
│   │   ├── About.tsx           # Company vision & support FAQ
│   │   ├── Admin.tsx           # Admin inventory & order panels
│   │   ├── Auth.tsx            # Login / Sign up Forms
│   │   ├── Cart.tsx            # Full shopping cart review
│   │   ├── Checkout.tsx        # Shipping forms & payment selection
│   │   ├── Dashboard.tsx       # User profile, orders, & wishlist
│   │   ├── Home.tsx            # Captivating hero page & category grids
│   │   ├── OrderTracking.tsx   # Order timeline status
│   │   └── Products.tsx        # Advanced catalog filtering
│   ├── App.tsx                 # Main routing & provider wrapper
│   ├── index.css               # Global Tailwind CSS imports (v4)
│   └── main.tsx                # App entry point with OAuth handler
├── index.html                  # HTML entry point
├── package.json                # Dependencies & scripts
└── tsconfig.json               # TypeScript configurations
```

---

## 🗄️ Database Design (Supabase Postgres)

The application uses an optimized, indexed PostgreSQL schema on Supabase.

### 1. `profiles` Table
Stores custom user profiles synced with Supabase Auth.
- `id` (uuid, Primary Key): Matches `auth.users.id`.
- `email` (text, NOT NULL): User email.
- `full_name` (text): Display name.
- `role` (text, default `'user'`): Either `'user'` or `'admin'`.
- `avatar_url` (text): Avatar image.
- `created_at` (timestamptz)

### 2. `products` Table
Stores smart gadgets and active stock.
- `id` (serial, Primary Key)
- `name` (text, NOT NULL)
- `description` (text)
- `category` (text): e.g., `'Wearables'`, `'Smart Home'`, `'Audio'`, `'Entertainment'`.
- `price` (double precision, NOT NULL)
- `discount_price` (double precision)
- `stock` (integer, default `10`)
- `image_url` (text)
- `rating` (double precision, default `4.5`)
- `reviews_count` (integer, default `0`)
- `created_at` (timestamptz)

### 3. `cart_items` Table
Enables database-backed persistent shopping carts.
- `id` (serial, Primary Key)
- `user_id` (uuid, NOT NULL)
- `product_id` (integer, NOT NULL)
- `quantity` (integer, default `1`)
- `created_at` (timestamptz)

### 4. `orders` Table
Tracks purchase transactions.
- `id` (serial, Primary Key)
- `user_id` (uuid, NOT NULL)
- `full_name` (text, NOT NULL)
- `email` (text, NOT NULL)
- `address` (text, NOT NULL)
- `city` (text, NOT NULL)
- `postal_code` (text, NOT NULL)
- `phone` (text, NOT NULL)
- `total_amount` (double precision, NOT NULL)
- `shipping_fee` (double precision)
- `tax` (double precision)
- `payment_method` (text, default `'COD'`)
- `status` (text, default `'Pending'`): `'Pending'`, `'Processing'`, `'Shipped'`, `'Delivered'`, `'Cancelled'`.
- `created_at` (timestamptz)

### 5. `order_items` Table
Line items for placed orders.
- `id` (serial, Primary Key)
- `order_id` (integer, NOT NULL)
- `product_id` (integer, NOT NULL)
- `quantity` (integer, NOT NULL)
- `price` (double precision, NOT NULL)

### 6. `wishlist` Table
Stores user favorites.
- `id` (serial, Primary Key)
- `user_id` (uuid, NOT NULL)
- `product_id` (integer, NOT NULL)
- `created_at` (timestamptz)

### 7. `reviews` Table
Stores rating feedback.
- `id` (serial, Primary Key)
- `product_id` (integer, NOT NULL)
- `user_id` (uuid, NOT NULL)
- `user_name` (text)
- `rating` (integer, NOT NULL)
- `comment` (text)
- `created_at` (timestamptz)

---

## 🔌 API Documentation (Backend REST Endpoints)

All request payloads should be JSON. Endpoints requiring authorization expect an `Authorization: Bearer <token>` header.

### 1. Products API (`/api/products`)
- **GET**: Fetch products with optional query parameters:
  - `q`: Search query.
  - `category`: Category filter.
  - `minPrice` / `maxPrice`: Price boundaries.
  - `sort`: `latest`, `price-asc`, `price-desc`, `rating`.
- **POST (Admin Only)**: Create a product.
  - Body: `{ name, description, category, price, discount_price, stock, image_url }`
- **PUT (Admin Only)**: Update a product.
  - Body: `{ id, name, description, category, price, discount_price, stock, image_url }`
- **DELETE (Admin Only)**: Delete a product.
  - Body: `{ id }`

### 2. Profile API (`/api/profile`)
- **GET (Auth)**: Retrieve the user profile (auto-creates if missing).
- **PUT (Auth)**: Update profile.
  - Body: `{ full_name, avatar_url }`

### 3. Cart API (`/api/cart`)
- **GET (Auth)**: Get user's merged database cart.
- **POST (Auth)**: Add item or increase quantity.
  - Body: `{ product_id, quantity }`
- **PUT (Auth)**: Set exact quantity.
  - Body: `{ id, quantity }`
- **DELETE (Auth)**: Remove item or clear cart.
  - Body: `{ id }` or `{ clearAll: true }`

### 4. Orders API (`/api/orders`)
- **GET (Auth)**: Retrieve user orders. If admin, returns **ALL** orders.
  - Query: `id` (optional) to fetch a single order with item details.
- **POST (Auth)**: Place a new order.
  - Body: `{ full_name, email, address, city, postal_code, phone, payment_method, cart_items: [{ product_id, quantity }] }`
- **PUT (Admin Only)**: Update order status.
  - Body: `{ id, status }`

### 5. Admin Stats API (`/api/admin-stats`)
- **GET (Admin Only)**: Retrieve aggregated dashboard metrics, status counts, and category revenues.

---

## 🛠️ Setup & Local Development

### 1. Prerequisites
- Node.js (v18 or higher)
- A free Supabase account

### 2. Environment Variables
Create a `.env` file in the root of the project:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Google OAuth Setup (Optional)
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_AUTH_PROXY=your_google_auth_proxy
```

### 3. Install & Start
```bash
# Install dependencies (already completed in pre-configured envs)
npm install

# Run Vite local development server
npm run dev
```

---

## 🚀 Deployment Guide

### Frontend & Serverless Backend on Vercel
The Vercel Serverless Functions in the `api/` directory are designed to deploy seamlessly alongside your React frontend:
1. Push your repository to GitHub.
2. Import the project on Vercel.
3. Configure your Environment Variables in the Vercel Project Settings.
4. Hit **Deploy**. Vercel automatically maps `api/*.js` to serverless routes (e.g., `/api/products`).

---

## 🔧 Troubleshooting & Common Error Fixes

### 1. "Database is paused" or "500 Internal Server Error"
- **Cause**: Supabase projects pause after periods of inactivity.
- **Fix**: The pre-installed `api/_wake.js` is automatically triggered on 500 errors to restore the project. Simply refresh the page after 10-20 seconds for automatic recovery.

### 2. "CORS / Access Blocked"
- **Fix**: All API files include explicit CORS headers:
  ```javascript
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  ```
  This ensures any external testing client (such as Postman or Thunder Client) can trigger endpoints without CORS restrictions.
