# FRUITORA — Complete Platform Workflow & Architecture Guide

> **"Freshness You Can Feel. Nature Delivered."**

This document describes the complete end-to-end workflow of **FRUITORA**, covering system architecture, user journeys, checkout & payment processing, real-time order tracking, custom fruit basket studio, recurring subscriptions, loyalty rewards, AI Fruit Assistant, RBAC admin control center, delivery partner portal, and single-image Docker deployment.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
  User["Customer / Admin / Driver Browser"] -->|"HTTP / WebSocket"| App["Unified Node + Express Server (Port 5050)"]
  App -->|"Static SPA (./public)"| React["React 18 + Vite + Tailwind + Three.js + GSAP"]
  App -->|"/api/v1/*"| API["REST Controllers + Zod + JWT + RBAC"]
  App -->|"/socket.io"| Socket["Socket.IO Real-Time Engine"]
  API -->|"Mongoose ODM"| DB[("MongoDB 8 (fruitora)")]
  Socket -->|"Order & Notification Rooms"| User
```

- **Development Mode (`npm run dev`)**: Vite (`localhost:5173`) proxies `/api` and `/socket.io` to Express (`localhost:5050`).
- **Single-Image Docker Mode (`docker compose up`)**: Express (`localhost:5050`) serves both the compiled React SPA (`./public`) and all `/api/v1/*` + `/socket.io` endpoints, and auto-seeds MongoDB on first boot via `seedIfEmpty()`.

---

## 2. Authentication, Session & RBAC Workflow

1. **Registration (`POST /api/v1/auth/register`)**:
   - Validates `fullName`, `email`, `password` (min 6 chars), optional `phone`, and optional `referralCode`.
   - Hashes password with `bcryptjs` (`10` salt rounds) in the `User` pre-save hook.
   - Generates a unique `referralCode` (`FRT-XXXXXX`). If referred, credits **250 pts** to the referrer and **200 pts** to the new user (otherwise **100 pts** welcome bonus).
   - Creates a `LoyaltyTransaction` and welcome `Notification`, signs a 7-day JWT, sets an HTTP-only `fruitora_token` cookie, and returns `{ token, user }`.
2. **Login (`POST /api/v1/auth/login`)**:
   - Verifies password, checks `isActive && !isRestricted`, sets HTTP-only cookie + returns JWT.
   - On the client (`useAppStore.login`), any guest cart items stored in `localStorage` (`fruitora_guest_cart`) are automatically synced to the user's MongoDB `Cart`.
3. **Logout (`POST /api/v1/auth/logout`)**:
   - Clears `fruitora_token` cookie (`httpOnly: true, sameSite: 'lax', path: '/'`), removes `localStorage` token, resets Zustand user/cart/wishlist state, and redirects to `/`.
4. **Role-Based Access Control (9 Roles)**:
   - `super_admin` (full access)
   - `store_admin`, `inventory_manager`, `order_manager`, `delivery_manager`, `support_agent`, `marketing_manager` (scoped `/api/v1/admin/*` routes + `AuditLog` tracking)
   - `delivery_partner` (scoped `/api/v1/delivery/*` portal)
   - `customer` (storefront, cart, checkout, `/dashboard`)

---

## 3. Product Discovery, Search & Catalogue Workflow

1. **Homepage (`/`)**:
   - Loads categories (`GET /api/v1/categories`) and products (`GET /api/v1/products?limit=24`).
   - Renders the dark-forest hero with Three.js 3D scene (`HeroScene3D`), integrated 4-column benefits bar, category grid, best sellers, seasonal banners, 30% OFF promo section, custom basket showcase, Why Choose FRUITORA, 4-step Freshness Journey, testimonials, subscription CTA, and MongoDB-persisted newsletter (`POST /api/v1/newsletter`).
2. **Shop Catalogue (`/shop`)**:
   - Supports live filtering by `q` (text search), `category`, `organic`, `seasonal`, `hasDiscount`, `taste` (Sweet, Citrus, Low-Calorie, Tropical, Smoothie-Ready), `origin`, `maxPrice`, `minRating`, and sorting (`popular`, `price_asc`, `price_desc`, `newest`, `rating`, `discount`).
   - Supports shared wishlist viewing via `?shared=<shareToken>` (`GET /api/v1/wishlist/shared/:shareToken`).
3. **Global Search Modal (`SearchModal.tsx`)**:
   - Debounced instant suggestions (`GET /api/v1/products/suggestions?q=...`), Smart Fruit Finder taste pills, trending searches, and `localStorage` search history.
4. **Product Details (`/product/:slug`)**:
   - Fetches product, reviews, and related items (`GET /api/v1/products/:slugOrId`), records `recentlyViewed` for authenticated users, lets users switch between weight variants (`250g`, `500g`, `1kg`, `2kg`, `5kg`) with dynamic pricing/stock, zoom images, compare up to 3 fruits (`CompareBar`), submit verified reviews (`POST /api/v1/products/:id/reviews`), **Add to Cart** (updates badge without interrupting browsing), or **Buy Now** (adds & routes to `/checkout`).

---

## 4. Smart Cart, Wishlist & Custom Basket Workflow

1. **Cart Persistence (`useAppStore.ts` + `/api/v1/cart`)**:
   - Guests persist items in `localStorage`; authenticated users persist items in MongoDB `Cart`.
   - Clicking **Add to Cart** increments the navbar badge and shows a toast without hijacking the page.
   - Users can adjust quantities, switch weight variants, **Save for Later**, **Move to Cart**, or open the slide-out `CartDrawer` / full dark-green `/cart` page.
2. **Multi-List Wishlists (`/api/v1/wishlist`)**:
   - Users can create multiple named shopping lists, toggle items, share public list URLs (`/shop?shared=<token>`), move items to cart, or delete lists.
3. **Build Your Own Fruit Basket (`/basket-builder`)**:
   - Users can choose from 7 predefined baskets or assemble a custom basket (selecting fruits, quantities, size `Small`/`Medium`/`Grand`, packaging, gift wrap, and greeting card).
   - Saving generates a shareable URL (`/basket-builder?share=<token>`).
   - Server-side `pricingService.ts` recalculates custom basket totals directly from DB product prices during checkout to prevent price tampering.

---

## 5. Checkout, Payment & Atomic Order Workflow

```mermaid
sequenceDiagram
  participant C as Client (/checkout)
  participant API as Express (/orders & /payments)
  participant DB as MongoDB
  participant IO as Socket.IO

  C->>API: POST /orders/preview (items, couponCode, redeemPoints)
  API-->>C: Server-verified subtotal, discount, deliveryFee, tax, total
  C->>API: POST /payments/create-intent (non-COD sandbox intent)
  API-->>C: clientSecret (sandbox)
  C->>API: POST /orders (idempotencyKey, address, slot, paymentMethod)
  API->>DB: Atomic stock decrement (Product.findOneAndUpdate stock >= qty)
  API->>DB: Create Order + LoyaltyTransaction + Notification + Clear Cart
  API-->>C: 201 Created { order }
  IO-->>C: Real-time status updates on /orders/:id
```

1. **4-Step Checkout (`/checkout`)**:
   - **Step 1 (Address)**: Select, add, or remove saved delivery addresses (`/api/v1/addresses`).
   - **Step 2 (Delivery)**: Pick delivery date and time window (`07:00 AM–09:00 AM` Dawn Express through `04:00 PM–08:00 PM`).
   - **Step 3 (Payment)**: Choose Card, UPI, Apple Pay, Google Pay, Wallet, or Cash on Delivery (sandbox mode), apply coupons (`FRESH15`, `WELCOME10`, `FREESHIP`), and redeem Fresh Rewards (`100 pts = $1.00`, capped at 30% of subtotal).
   - **Step 4 (Review & Confirm)**: Places order idempotently with atomic stock checks (`stock >= quantity`), awards `2 pts` per `$1`, updates membership tier (`Green Starter` → `Fresh Explorer` → `Premium Harvest` → `Elite Orchard`), and clears the cart.

---

## 6. Live Order Tracking, Subscriptions & Loyalty Workflow

1. **Live Order Tracking (`/orders/:id`)**:
   - Connects to Socket.IO room `order:<id>` for instant status pushes across all 12 lifecycle states (`Order placed` → `Payment confirmed` → `Order accepted` → `Picking products` → `Quality checking` → `Packed` → `Dispatched` → `Out for delivery` → `Delivered` / `Cancelled` / `Return requested` / `Refunded`).
   - Supports **Print Invoice**, **Cancel Order** (before dispatch, automatically restoring product stock & marking payment refunded), **Request Refund**, and **Rate Order**.
2. **Recurring Subscriptions (`/subscriptions`)**:
   - Plans: `Daily Fresh`, `Weekly Fresh`, `Family Plan`, `Premium Organic Plan`, `Office Fruit Plan`, and `Custom Subscription`.
   - From `/dashboard?tab=subscriptions`, customers can **Pause**, **Resume**, **Skip Next Delivery**, or **Cancel**.

---

## 7. AI Fresh Bot, Recipes, i18n & Support Workflow

- **FRUITORA Fresh Bot (`POST /api/v1/ai/assistant`)**: Floating assistant that parses customer intent (seasonal, organic, smoothie, low-calorie, recipes, storage tips, delivery/coupons) and returns live MongoDB product recommendations with one-click Add to Cart.
- **Recipes & Fruit Journal (`/recipes`)**: Editorial guides and recipes with one-click **Add All Ingredients to Cart**.
- **Multilingual & Multi-Currency**: Instant switching across 6 languages (`en`, `hi`, `or`, `es`, `fr`, `de`) and 5 currencies (`USD`, `INR`, `SGD`, `EUR`, `GBP`).
- **Support Center (`/contact` & `/dashboard?tab=support`)**: Creates `TKT-XXXXXX` tickets in MongoDB with two-way customer/agent replies.

---

## 8. Admin Control Center (`/admin`) & Delivery Portal (`/delivery`)

- **Admin Control Center (`/admin`)**: Dark forest-green SaaS dashboard with 15 sidebar modules (`Dashboard`, `Products`, `Categories`, `Orders`, `Customers`, `Analytics`, `Marketing`, `Inventory`, `Suppliers`, `Deliveries`, `Payments`, `Subscriptions`, `Reviews`, `Support`, `Settings`). Supports live KPIs, SVG Sales Overview chart, Top Selling Fruits, Low-Stock Alerts, Product CRUD, Order status & driver assignment, CSV export, RBAC role updates, Coupon management, Ticket resolution, Newsletter subscribers, and `AuditLog` inspection.
- **Delivery Partner Portal (`/delivery`)**: Driver availability toggle, earnings & completed drops metrics, and one-click status updates (`Out for delivery` → `Delivered` with proof-of-delivery & COD settlement).

---

## 9. Complete API Surface (`/api/v1/*`)

| Route Prefix | Purpose |
| :--- | :--- |
| `/auth` | Register, login, logout, profile, password change, forgot password, deactivate |
| `/products` | Search, filter, sort, suggestions, filter metadata, product detail, reviews |
| `/categories` | 24 fruit categories |
| `/cart` | Persistent cart items, quantity/variant updates, save for later, move to cart |
| `/wishlist` | Multiple shopping lists, toggle items, share token, delete list |
| `/addresses` | Customer address book CRUD & default flag |
| `/orders` | Server-side pricing preview, atomic order creation, cancel, refund request, rate |
| `/payments` | Sandbox payment intent creation, webhook handler, transaction history |
| `/coupons` | Active coupons & validation |
| `/subscriptions` | Plans, create, pause/resume/cancel, skip delivery |
| `/baskets` | Predefined baskets, save custom basket, share token |
| `/loyalty` | Fresh Rewards balance, tier & transaction history |
| `/notifications` | In-app notifications & mark-all-read |
| `/support` | Ticket creation, customer list, replies |
| `/recipes` | Recipes & fruit journal articles |
| `/delivery` | Assigned orders, availability toggle, delivery status & POD |
| `/admin` | RBAC analytics, products, orders, users/roles, coupons, tickets, newsletter, audit logs |
| `/ai` | FRUITORA Fresh Bot assistant |
| `/newsletter` | Email newsletter signup |
| `/health` & `/api-docs` | Health check & Swagger/OpenAPI UI |
