# CaféFlow — Modern Café Operating System & Customer Experience Platform

CaféFlow is a modern operating system and customer experience platform for cafés. Built with Node.js, Express, MongoDB, TypeScript, React, Vite, and Tailwind CSS, it provides a high-reliability, production-grade foundation for café management, authentication, role-based authorization, catalog management, cart & checkout, order tracking, online payments, tax invoices, and UI design systems.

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

### Phase 3 — Cart, Checkout & Order Management System
* **Redux Cart & LocalStorage Persistence**: Client-side cart state with automatic `localStorage` synchronization (`cafeflow_cart`), total item count calculation, and quantity controls.
* **Authoritative Server Pricing**: The backend recalculates item unit prices, subtotals, GST tax (5%), delivery fees (₹40 for delivery), and total amounts from trusted database records.
* **Order Creation & Status Lifecycle**: Unique human-friendly order numbers (`CF-YYYYMMDD-XXXX`) and state machine transitions (`PENDING` -> `CONFIRMED` -> `PREPARING` -> `READY` -> `COMPLETED`).

### Phase 4 — Payments, Invoices & Payment Lifecycle (NEW)
* **Payment Provider Abstraction**: Decoupled `IPaymentProvider` interface (`PaymentService -> PaymentProvider -> RazorpayProvider / MockPaymentProvider`) allowing provider swaps without breaking business logic.
* **Razorpay Sandbox Integration**: HMAC SHA256 cryptographic signature verification for payment verification and webhook event handling (`x-razorpay-signature`).
* **Server-Authoritative Payment Amount**: Payment order amounts originate strictly from verified database records. Client-submitted prices are rejected.
* **Idempotency & Duplicate Prevention**: Deduplicates webhooks and payment verifications via `PaymentEvent` and `providerPaymentId` tracking to prevent double payments or duplicate invoices.
* **Official Tax Invoice Generation**: Auto-generates unique tax invoices (`INV-CF-YYYYMMDD-XXXX`) upon payment verification with a printable HTML view at `/customer/orders/:id/invoice`.
* **Customer Payment Receipts & Admin Refunds**: View customer transaction history at `/customer/payments` and process administrative refunds at `/admin/payments`.

---

## 🚀 Tech Stack

### Backend
* **Runtime**: Node.js & Express.js with TypeScript (`tsx`)
* **Database**: MongoDB with Mongoose ORM
* **Security & Payments**: Crypto (HMAC SHA256), Razorpay Provider, JWT (`jsonwebtoken`), Cookie Parser, Rate Limiting
* **Validation**: Zod schema validation
* **Testing**: Vitest + Supertest + MockPaymentProvider

### Frontend
* **Core**: React 18 + TypeScript + Vite
* **Styling**: Tailwind CSS + Lucide React Icons
* **State Management**: Redux Toolkit + TanStack React Query v5
* **Form & Validation**: React Hook Form + Zod
* **Testing**: Vitest + React Testing Library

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

# Phase 4 Payments & Notifications Configuration
PAYMENT_MODE=mock
RAZORPAY_KEY_ID=rzp_test_mockkey12345
RAZORPAY_KEY_SECRET=rzp_secret_mocksecret12345
RAZORPAY_WEBHOOK_SECRET=rzp_webhook_mocksecret12345
EMAIL_PROVIDER=
EMAIL_FROM=support@cafeflow.com
```

---

## ⚡ Local Development Quickstart

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Database Accounts & Catalog Data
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

### 3. Run Client & Server Concurrently
```bash
npm run dev
# Server API: http://localhost:5000/api/v1
# Client Web: http://localhost:5173
```

---

## 📡 API Reference

### Payment & Invoice Endpoints (NEW)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/payments/create` | Create payment order with gateway | Customer |
| `POST` | `/api/v1/payments/verify` | Verify HMAC payment signature | Customer |
| `POST` | `/api/v1/payments/retry` | Retry failed payment | Customer |
| `POST` | `/api/v1/payments/webhook` | Razorpay webhook callback listener | Public (Signature Verified) |
| `GET` | `/api/v1/payments` | Customer payment history | Customer |
| `GET` | `/api/v1/payments/orders/:id/invoice` | Get order tax invoice (JSON / HTML) | Customer / Admin |
| `GET` | `/api/v1/payments/admin` | Admin payment transaction list | ADMIN, MANAGER, STAFF |
| `POST` | `/api/v1/payments/:id/refund` | Initiate refund for paid order | ADMIN, MANAGER |

---

## 🧪 Testing & Verification

To run all backend integration test suites (Auth, Catalog, Orders, & Payments):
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
* **Phase 4 (Completed)**: Payment Provider Abstraction, Razorpay Sandbox & Signature Verification, Idempotent Webhooks, Tax Invoice Generation, Customer Payment Receipts, Admin Refunds
* **Phase 5 (Next)**: Table QR Ordering & Session Management, Kitchen Display System (KDS) Live Queue, Inventory Deduction & Auto-Stock
