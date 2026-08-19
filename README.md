# CaféFlow — Modern Café Operating System & Customer Experience Platform

CaféFlow is a modern operating system and customer experience platform for cafés. Built with Node.js, Express, MongoDB, TypeScript, React, Vite, and Tailwind CSS, it provides a high-reliability, production-grade foundation for café management, authentication, role-based authorization, catalog management, cart & checkout, order tracking, and UI design systems.

---

## 🌟 Project Overview

### Phase 1 — Core Monorepo & Auth Foundation
* **MERN + TypeScript Monorepo**: Type-safe end-to-end code structure.
* **JWT & Cookie Authentication**: HTTP-only secure cookie and Bearer token hybrid authentication.
* **Role-Based Access Control (RBAC)**: Strict role boundaries for `CUSTOMER`, `STAFF`, `MANAGER`, and `ADMIN`.
* **Stitch MCP UI System**: Inspired by Linear and Stripe, using a refined Espresso & Warm Neutral design language.

### Phase 2 — Menu & Catalog Management System
* **Categories Management**: Full CRUD for menu categories with image, display order, slug, and active status.
* **Menu Item Catalog**: Comprehensive menu item CRUD with pricing in INR (₹), preparation time, calories, dietary flags (`isVeg`), tags, ingredients, and allergen info.
* **Customization Data Model**: Flexible customization options (e.g. Size, Milk options, Flavor syrups) with price modifiers.
* **Customer Menu Browsing**: Public `/menu` catalog with real-time debounced search, category filtering, dietary toggles, sorting, and URL query param synchronization (`/menu?category=coffee&veg=true&search=latte`).
* **Menu Item Details**: Detailed item view at `/menu/:slug` featuring image galleries, customization selection preview, ingredients, allergens, and availability badges.
* **Admin Management**: Dedicated administrative interfaces at `/admin/categories` and `/admin/menu` with search, quick availability toggles, modal dialogs, and safe category deletion checks.

### Phase 3 — Cart, Checkout & Order Management System (NEW)
* **Redux Cart & LocalStorage Persistence**: Client-side cart state with automatic `localStorage` synchronization (`cafeflow_cart`), total item count calculation, quantity increment/decrement, line-item removal, and automatic deduplication based on unique customization combinations.
* **Authoritative Server Pricing**: The backend recalculates all item unit prices, subtotals, configurable taxes (5% GST), delivery fees (₹40 for delivery), discounts, and final totals from trusted database records during checkout. Client-provided prices are never trusted directly.
* **Order Types Support**: Full support for `TAKEAWAY`, `DELIVERY` (with delivery address collection), and `DINE_IN` (with table selection rule notice).
* **Order Creation & Idempotency**: Transaction-safe order creation with unique human-friendly order numbers (format: `CF-YYYYMMDD-XXXX`). Idempotency key protection prevents duplicate submissions.
* **Order Tracking & Customer History**: Live order tracking timeline (`PENDING` -> `CONFIRMED` -> `PREPARING` -> `READY` -> `COMPLETED`) with real-time status polling, snapshot receipts, and customer order cancellation (allowed while status is `PENDING`).
* **Admin Order Management**: Dedicated order management dashboard at `/admin/orders` supporting status filters, order type filters, search by order number/customer details, view details drawer, and safe status transitions via centralized state machine.

---

## 🚀 Tech Stack

### Backend
* **Runtime**: Node.js & Express.js with TypeScript (`tsx`)
* **Database**: MongoDB with Mongoose ORM
* **Security**: JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Cookie Parser (`cookie-parser`), Rate Limiting (`express-rate-limit`)
* **Validation**: Zod schema validation
* **Testing**: Vitest + Supertest

### Frontend
* **Core**: React 18 + TypeScript + Vite
* **Styling**: Tailwind CSS + Lucide React Icons
* **State Management**: Redux Toolkit (Auth state & Cart state with `localStorage`) + TanStack React Query v5 (Server cache & mutations)
* **Form & Validation**: React Hook Form + Zod
* **Testing**: Vitest + React Testing Library

---

## 🏗️ Folder Structure

```
CaféFlow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/       # MenuItemForm component
│   │   │   ├── cart/        # CartItemRow, CartSummary components
│   │   │   ├── menu/        # MenuItemCard, CategoryBar, MenuFilters
│   │   │   └── ui/          # UI primitives (Button, Card, Modal, Badge, Toast, etc.)
│   │   ├── hooks/           # TanStack Query hooks (useCategories, useMenuItems, useOrders)
│   │   ├── layouts/         # PublicLayout, CustomerLayout, AdminLayout shells
│   │   ├── pages/           # CustomerMenuPage, CartPage, CheckoutPage, CustomerOrdersPage, OrderDetailPage, AdminOrdersPage, etc.
│   │   ├── services/        # Centralized API clients (apiClient, authApi, categoryApi, menuApi, orderApi)
│   │   ├── store/           # Redux Toolkit auth & cart slices
│   │   ├── types/           # TypeScript interfaces for Category, MenuItem, Order, CartItem, etc.
│   │   ├── index.css        # Tailwind directives & design tokens
│   │   └── App.tsx          # Application routing & TanStack Query provider
│   ├── tailwind.config.js   # CaféFlow color palette & typography
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/          # MongoDB connection & Zod env validation
│   │   ├── controllers/     # Auth, Admin, Category, Menu, and Order controllers
│   │   ├── middleware/      # Error handler, authenticate, authorize, optionalAuthenticate
│   │   ├── models/          # Mongoose User, Category, MenuItem, and Order schemas & indexes
│   │   ├── routes/          # Express REST routes (/api/v1/auth, /api/v1/categories, /api/v1/menu, /api/v1/orders)
│   │   ├── scripts/         # Seed script populating demo users, categories, & items
│   │   ├── services/        # Business logic for Auth, Category, Menu, Pricing, OrderStatus, and Order
│   │   ├── tests/           # Integration tests for Auth, Catalog, & Order APIs
│   │   ├── validations/     # Zod validation schemas
│   │   └── app.ts           # Express app setup
│   └── package.json
│
├── .env.example
├── package.json             # Root monorepo scripts (concurrently dev runner)
└── README.md
```

---

## 🔐 Environment Configuration

Copy `.env.example` to `.env` in the root directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cafeflow
JWT_SECRET=cafeflow_jwt_secret_key_change_in_production_32chars!
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## ⚡ Local Development Quickstart

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Database Accounts & Catalog Data
Run the seed script to populate initial demo users (`ADMIN`, `MANAGER`, `STAFF`, `CUSTOMER`), 7 categories, and 16 menu items:
```bash
npm run seed
```

**Seeded Demo Accounts:**
| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@cafeflow.com` | `AdminPass123!` |
| **Manager** | `manager@cafeflow.com` | `ManagerPass123!` |
| **Staff** | `staff@cafeflow.com` | `StaffPass123!` |
| **Customer** | `customer@cafeflow.com` | `CustomerPass123!` |

### 3. Run Client & Server Concurrently (Single Command)
```bash
npm run dev
# Server API: http://localhost:5000/api/v1
# Client Web: http://localhost:5173
```

---

## 📡 API Reference

Base URL: `/api/v1`

### Authentication Endpoints
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Register new account | Public |
| `POST` | `/api/v1/auth/login` | Log in and receive HTTP-only cookie | Public |
| `POST` | `/api/v1/auth/logout` | Log out and clear cookie | Authenticated |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile | Authenticated |

### Categories & Menu Endpoints
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/v1/categories` | List all categories with item counts | Public |
| `POST` | `/api/v1/categories` | Create category | ADMIN, MANAGER |
| `GET` | `/api/v1/menu` | Query paginated menu items with filters | Public |
| `GET` | `/api/v1/menu/:id` | Get menu item details by ID or slug | Public |

### Order Management Endpoints (NEW)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/orders/validate-cart` | Validate cart items & calculate authoritative server prices | Public / Customer |
| `POST` | `/api/v1/orders` | Create new order (with idempotency support) | Customer |
| `GET` | `/api/v1/orders` | Get paginated customer order history | Customer |
| `GET` | `/api/v1/orders/admin` | Query admin orders with search & filters | ADMIN, MANAGER, STAFF |
| `GET` | `/api/v1/orders/:id` | Get detailed order snapshot (ownership checked) | Customer / Admin |
| `PATCH` | `/api/v1/orders/:id/cancel` | Cancel order (allowed while status is `PENDING`) | Customer / Admin |
| `PATCH` | `/api/v1/orders/:id/status` | Update order status via state machine | ADMIN, MANAGER, STAFF |

---

## 🧪 Testing & Verification

To run all backend integration test suites (Auth, Catalog, & Orders):
```bash
npm --prefix server run test
```

To run full production build verification (TypeScript + Vite):
```bash
npm run build
```

---

## 🗺️ Roadmap Progression

* **Phase 1 (Completed)**: Monorepo Setup, JWT Cookie Auth, RBAC, User Profiles, Application Shells
* **Phase 2 (Completed)**: Menu Categories, Menu Catalog, Customizations Model, Customer Browsing & Details, Admin Catalog Management
* **Phase 3 (Completed)**: Cart State & Persistence, Checkout Flow, Authoritative Server Pricing, Order Creation, Real-Time Tracking, Customer History, Admin Order Processing
* **Phase 4 (Next)**: Payment Gateway Integration (Razorpay/Stripe), Table QR Ordering & Session Management, Kitchen Display System (KDS) Live Queue
