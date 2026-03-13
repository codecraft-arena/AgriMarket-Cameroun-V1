# AgriVente Cameroun - Task Checklist

## Planning

- [x] Analyze project requirements from image
- [x] Review color palettes
- [x] Write implementation plan
- [x] Get user approval on plan

## Project Setup

- [/] Initialize React (Vite) frontend (installing...)
- [x] Initialize Node.js (Express) backend
- [ ] Configure Supabase project and schema
- [x] Set up environment variables (.env.example)

## Backend (Node.js + Express)

- [x] Auth routes (register, login, logout) via Supabase Auth
- [x] Products CRUD routes
- [x] Categories routes
- [x] Orders routes
- [x] Cart routes
- [x] User profile routes (via auth/me)
- [ ] Image upload (Supabase Storage)

## Frontend (React + Vite)

- [/] Design system / global CSS (color palette, typography)
- [ ] Layout components (Navbar, Footer, Sidebar)
- [ ] Auth pages (Login, Register)
- [ ] Home / Landing page
- [ ] Product listing page (with filters by category)
- [ ] Product detail page
- [ ] Cart page
- [ ] Checkout page
- [ ] Order history page
- [ ] Seller dashboard (add/edit/delete products)
- [ ] Admin dashboard

## Database (Supabase)

- [x] users table (via Supabase Auth)
- [x] profiles table
- [x] categories table (with seed data)
- [x] products table
- [x] orders table
- [x] order_items table
- [x] cart_items table
- [x] Row Level Security (RLS) policies
- [x] schema.sql written

## Verification

- [ ] Test auth flow (register, login, logout)
- [ ] Test product CRUD
- [ ] Test cart and checkout flow
- [ ] Test seller dashboard
- [ ] Browser walkthrough recording
