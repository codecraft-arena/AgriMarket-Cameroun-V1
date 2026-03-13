# AgriVente Cameroun — Implementation Plan

**Online Agricultural Products Marketplace for Cameroon**

An e-commerce web platform that allows farmers/sellers to list and sell agricultural products (fruit trees, seeds, animal feed, livestock) and buyers to browse, order, and purchase them online.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| Storage | Supabase Storage (product images) |
| Styling | Vanilla CSS (custom design system) |

---

## User Review Required

> [!IMPORTANT]
> **Color Palette Choice**: You have 3 palettes in the project folder. I recommend **"Fresh Greens"** (`#386641`, `#6A994E`, `#A7C957`, `#F2E8CF`, `#BC4749`) as it combines earthy greens with a warm cream and a warm red accent — perfect for an agricultural marketplace. Please confirm or choose another.

> [!IMPORTANT]
> **User Roles**: The app will have 3 roles — **Buyer**, **Seller**, and **Admin**. Sellers can list products; Buyers can browse and order; Admins manage the platform. Please confirm this is correct.

> [!IMPORTANT]
> **Payment**: For the prototype, the checkout will simulate payment (no real payment gateway). Should I integrate a real payment provider (e.g., Mobile Money / MTN / Orange Money) later?

---

## Proposed Changes

### 1. Project Initialization

#### [NEW] Frontend — `frontend/` (React + Vite)
```
frontend/
├── src/
│   ├── assets/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Route-level pages
│   ├── context/         # Auth context, Cart context
│   ├── hooks/           # Custom hooks
│   ├── services/        # API call functions
│   ├── styles/          # Global CSS, variables
│   └── main.jsx
├── index.html
└── vite.config.js
```

#### [NEW] Backend — `backend/` (Node.js + Express)
```
backend/
├── src/
│   ├── routes/          # Express routers
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth middleware, error handler
│   ├── config/          # Supabase client config
│   └── index.js
├── .env
└── package.json
```

---

### 2. Database Schema (Supabase)

#### Tables

| Table | Key Columns |
|---|---|
| `profiles` | id (FK auth.users), full_name, role (buyer/seller/admin), phone, location, avatar_url |
| `categories` | id, name, slug, icon |
| `products` | id, seller_id, category_id, name, description, price, unit, stock_qty, image_url, is_active |
| `cart_items` | id, user_id, product_id, quantity |
| `orders` | id, buyer_id, total_amount, status, delivery_address, created_at |
| `order_items` | id, order_id, product_id, quantity, unit_price |

#### [NEW] SQL migration file: `backend/supabase/schema.sql`
- Creates all tables above
- Enables Row Level Security (RLS) on all tables
- Policies: buyers see active products; sellers manage own products; admins see all

---

### 3. Backend Routes (Node.js + Express)

#### [NEW] `backend/src/routes/auth.js`
- `POST /api/auth/register` — register with role
- `POST /api/auth/login`
- `POST /api/auth/logout`

#### [NEW] `backend/src/routes/products.js`
- `GET /api/products` — list with filters (category, price, search)
- `GET /api/products/:id` — product detail
- `POST /api/products` — create (seller only)
- `PUT /api/products/:id` — update (seller only)
- `DELETE /api/products/:id` — delete (seller only)

#### [NEW] `backend/src/routes/categories.js`
- `GET /api/categories`

#### [NEW] `backend/src/routes/cart.js`
- `GET /api/cart`
- `POST /api/cart` — add item
- `PUT /api/cart/:id` — update quantity
- `DELETE /api/cart/:id` — remove item

#### [NEW] `backend/src/routes/orders.js`
- `POST /api/orders` — place order (from cart)
- `GET /api/orders` — buyer's order history
- `GET /api/orders/:id` — order detail
- `PUT /api/orders/:id/status` — update status (seller/admin)

#### [NEW] `backend/src/routes/upload.js`
- `POST /api/upload` — upload image to Supabase Storage

---

### 4. Frontend Pages & Components

#### Design System — `frontend/src/styles/`
- CSS variables: Fresh Greens palette (`--color-primary: #386641`, etc.)
- Typography: Google Font **"Outfit"**
- Reusable button, card, badge, input styles
- Smooth hover animations and transitions

#### Pages

| Page | Route | Description |
|---|---|---|
| Landing | `/` | Hero section, featured products, categories |
| Products | `/products` | Grid with search + category filters |
| Product Detail | `/products/:id` | Images, description, add to cart |
| Cart | `/cart` | Cart items, total, checkout button |
| Checkout | `/checkout` | Delivery address, order summary, confirm |
| Order History | `/orders` | Buyer's past orders |
| Login | `/login` | Auth form |
| Register | `/register` | Auth form with role selection |
| Seller Dashboard | `/seller` | My products, add/edit/delete |
| Admin Dashboard | `/admin` | All users, products, orders |

#### Key Components
- `Navbar` — logo, search bar, cart icon, user menu
- `ProductCard` — image, name, price, category badge, add-to-cart
- `CategoryFilter` — horizontal scrollable category chips
- `CartDrawer` — slide-in cart sidebar
- `AuthGuard` — protect routes by role

---

## Verification Plan

### Automated Tests
Since this is a new project, I will write basic integration tests for the backend API using **Jest + Supertest**:

```bash
# From backend/ directory:
npm test
```

Tests will cover:
- `GET /api/products` returns 200 with array
- `POST /api/auth/register` creates a user
- `POST /api/cart` adds an item (authenticated)

### Browser Verification (Manual)
After running both servers:

```bash
# Terminal 1 — Backend
cd backend && npm run dev   # runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend && npm run dev  # runs on http://localhost:5173
```

**Manual test steps:**
1. Open `http://localhost:5173` — verify landing page loads with hero and categories
2. Click **"S'inscrire"** → register as a **Seller** → verify redirect to seller dashboard
3. Add a product (name, price, image, category) → verify it appears in the product listing
4. Log out → register as a **Buyer**
5. Browse products, click one → verify product detail page
6. Click **"Ajouter au panier"** → verify cart icon updates
7. Go to cart → verify item is listed → click **"Commander"**
8. Fill delivery address → confirm order → verify order appears in order history
