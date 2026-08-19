# CaféFlow — Modern Café Operating System & Customer Experience Platform

CaféFlow is a modern operating system and customer experience platform for cafés. Built with Node.js, Express, MongoDB, TypeScript, React, Vite, and Tailwind CSS, it provides a high-reliability, production-grade foundation for café management, authentication, role-based authorization, catalog management, and UI design systems.

---

## 🌟 Project Overview

### Phase 1 — Core Monorepo & Auth Foundation
* **MERN + TypeScript Monorepo**: Type-safe end-to-end code structure.
* **JWT & Cookie Authentication**: HTTP-only secure cookie and Bearer token hybrid authentication.
* **Role-Based Access Control (RBAC)**: Strict role boundaries for `CUSTOMER`, `STAFF`, `MANAGER`, and `ADMIN`.
* **Stitch MCP UI System**: Inspired by Linear and Stripe, using a refined Espresso & Warm Neutral design language.

### Phase 2 — Menu & Catalog Management System (NEW)
* **Categories Management**: Full CRUD for menu categories with image, display order, slug, and active status.
* **Menu Item Catalog**: Comprehensive menu item CRUD with pricing in INR (₹), preparation time, calories, dietary flags (`isVeg`), tags, ingredients, and allergen info.
* **Customization Data Model**: Flexible customization options (e.g. Size, Milk options, Flavor syrups) with price modifiers.
* **Customer Menu Browsing**: Public `/menu` catalog with real-time debounced search, category filtering, dietary toggles, sorting, and URL query param synchronization (`/menu?category=coffee&veg=true&search=latte`).
* **Menu Item Details**: Detailed item view at `/menu/:slug` featuring image galleries, customization selection preview, ingredients, allergens, and availability badges.
* **Admin Management**: Dedicated administrative interfaces at `/admin/categories` and `/admin/menu` with search, quick availability toggles, modal dialogs, and safe category deletion checks.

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
* **State Management**: Redux Toolkit (Client Auth state) + TanStack React Query v5 (Server cache & mutations)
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
│   │   │   ├── menu/        # MenuItemCard, CategoryBar, MenuFilters
│   │   │   └── ui/          # UI primitives (Button, Card, Modal, Badge, Toast, etc.)
│   │   ├── hooks/           # TanStack Query hooks (useCategories, useMenuItems, useCatalogStats)
│   │   ├── layouts/         # Public, Customer, and Admin layout shells
│   │   ├── pages/           # CustomerMenuPage, MenuItemDetailPage, AdminCategoriesPage, AdminMenuPage, etc.
│   │   ├── services/        # Centralized API clients (apiClient, authApi, categoryApi, menuApi)
│   │   ├── store/           # Redux Toolkit auth slice
│   │   ├── types/           # TypeScript interfaces for Category, MenuItem, Customizations, etc.
│   │   ├── index.css        # Tailwind directives & design tokens
│   │   └── App.tsx          # Application routing & TanStack Query provider
│   ├── tailwind.config.js   # CaféFlow color palette & typography
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/          # MongoDB connection & Zod env validation
│   │   ├── controllers/     # Auth, Admin, Category, and Menu controllers
│   │   ├── middleware/      # Error handler, authenticate, authorize, optionalAuthenticate
│   │   ├── models/          # Mongoose User, Category, and MenuItem schemas & indexes
│   │   ├── routes/          # Express REST routes (/api/v1/auth, /api/v1/categories, /api/v1/menu)
│   │   ├── scripts/         # Seed script populating demo users, categories, & items
│   │   ├── services/        # Business logic for Auth, Category, and Menu
│   │   ├── tests/           # Integration tests for Auth & Catalog APIs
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
| `PATCH` | `/api/v1/auth/profile` | Update profile details | Authenticated |
| `PATCH` | `/api/v1/auth/password` | Change user password | Authenticated |

### Categories Endpoints
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/v1/categories` | List all categories with item counts | Public / Optional Auth |
| `GET` | `/api/v1/categories/:id` | Get category details | Public |
| `POST` | `/api/v1/categories` | Create new category | ADMIN, MANAGER |
| `PATCH` | `/api/v1/categories/:id` | Update category details | ADMIN, MANAGER |
| `DELETE` | `/api/v1/categories/:id` | Safe delete category (blocks if items exist) | ADMIN, MANAGER |

### Menu Endpoints
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/v1/menu` | Query paginated menu items with filters | Public / Optional Auth |
| `GET` | `/api/v1/menu/stats` | Get catalog summary statistics | ADMIN, MANAGER, STAFF |
| `GET` | `/api/v1/menu/:id` | Get menu item details by ID or slug | Public |
| `POST` | `/api/v1/menu` | Create new menu item | ADMIN, MANAGER |
| `PATCH` | `/api/v1/menu/:id` | Update menu item details / availability | ADMIN, MANAGER |
| `DELETE` | `/api/v1/menu/:id` | Delete menu item | ADMIN, MANAGER |

### Flexible Menu Query Parameters
`GET /api/v1/menu` supports:
* `page` (number, default: 1)
* `limit` (number, default: 12)
* `search` (string, searches name, description, ingredients, tags)
* `category` (string, category slug or ObjectId)
* `isVeg` (boolean)
* `isAvailable` (boolean)
* `sort` (`newest`, `popular`, `price_asc`, `price_desc`, `name_asc`)

---

## 🧪 Testing & Verification

To run backend integration test suite (Auth, RBAC, Categories, & Menu items):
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
* **Phase 3 (Next)**: Cart, Table QR Code Integration, Checkout, Orders API, Kitchen Display System (KDS)
* **Phase 4**: Payments Integration, Inventory Control, Loyalty Rewards, & Sales Analytics
