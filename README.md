# FRUITORA — The Next Generation Fruit Shopping Experience

> **"Freshness You Can Feel. Nature Delivered."**

FRUITORA is a full-stack MERN + TypeScript fruit e-commerce marketplace featuring a 3D/GSAP-animated storefront, 24+ curated fruit categories, interactive Build-Your-Own-Basket studio, recurring fruit subscriptions, real-time Socket.IO order tracking, FRUITORA Fresh Rewards loyalty program, an RBAC-protected Admin Control Center (`/admin`), a Delivery Partner Portal (`/delivery`), and an AI Fruit Assistant (`FRUITORA Fresh Bot`).

---

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP, Three.js / React Three Fiber, Lenis, TanStack Query, Zustand, React Router
- **Backend:** Node.js, Express, TypeScript, MongoDB + Mongoose, Socket.IO, JWT + HTTP-only cookies, Zod, Helmet, Swagger/OpenAPI
- **Testing & DevOps:** Vitest, Supertest, React Testing Library, Docker & Docker Compose, GitHub Actions CI

---

## Quick Start

### 1. Prerequisites
- Node.js v20+
- MongoDB running locally on `mongodb://127.0.0.1:27017/fruitora`

### 2. Install & Seed
```bash
npm install
npm --prefix server install
npm --prefix client install
npm --prefix server run seed
```

### 3. Run Development Servers
```bash
npm run dev
```
- **Storefront:** `http://localhost:5173`
- **API Server:** `http://localhost:5000`
- **Swagger API Docs:** `http://localhost:5000/api-docs`

---

## Demo Accounts (Password: `Password123!`)
| Role | Email | Portal |
| :--- | :--- | :--- |
| **Customer** | `customer@fruitora.com` | `/dashboard` |
| **Super Admin** | `admin@fruitora.com` | `/admin` |
| **Store Admin** | `storeadmin@fruitora.com` | `/admin` |
| **Delivery Partner** | `driver@fruitora.com` | `/delivery` |

---

## Testing
```bash
npm --prefix server test
npm --prefix client test
```

## Docker Deployment
```bash
docker compose up --build
```


## Docker image
use - docker pull pawanrao09/frutoria:1.0.1 
- the latest image is been deployed, so u can pull the image from directly provider pawanrao09.
use - docker run pawanrao09/frutoria:1.0.1
- it will help full for running the image in your local
