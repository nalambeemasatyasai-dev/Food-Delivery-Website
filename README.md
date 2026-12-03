# Tomato — Full-Stack Food Delivery Platform

A full-stack MERN food delivery application with a customer storefront, an admin dashboard, and a serverless-ready Express API deployed on Vercel with MongoDB Atlas and Stripe Checkout (test mode).

## Live Deployments (Vercel)

- **Customer App:** https://tomato-del-frontend.vercel.app
- **Admin Panel:** https://tomato-del-admin.vercel.app
- **Backend API:** https://tomato-del-backend.vercel.app

## Features

### Customer Storefront (`frontend/`)
- Browse menu dishes and filter across 8 food categories (`Salad`, `Rolls`, `Deserts`, `Sandwich`, `Cake`, `Pure Veg`, `Pasta`, `Noodles`)
- Dark / light theme toggle persisted in `localStorage`
- Sign up & login using `bcryptjs` password hashing and JWT authentication
- Persistent user shopping cart synced with MongoDB
- First-order promo code **`FIRST200`** (20% off subtotal, capped at `$200`, validated server-side for users with zero prior paid orders and applied via Stripe Coupon)
- Stripe Checkout payment flow (test mode) and real-time order tracking (`/myorders`)

### Admin Dashboard (`admin/`)
- **Add Items (`/add`):** Create new food items with image upload, description, category, and price
- **List Items (`/list`):** View and remove menu items
- **Orders (`/orders`):** View placed orders and update order status (`Food Processing` → `Out for delivery` → `Delivered`)

### Backend API (`backend/`)
- Express.js REST API (`/api/food`, `/api/user`, `/api/cart`, `/api/order`, `/images/:filename`)
- Serverless-ready entry (`api/index.js` + `server.js`) with cached Mongoose connections (`config/db.js`)
- MongoDB `foodimages` collection storage via `multer.memoryStorage()` so uploaded images persist across Vercel serverless deployments

## Tech Stack

- **Frontend & Admin:** React 18, Vite, React Router v6, Axios, React Toastify
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Stripe SDK
- **Database & Hosting:** MongoDB Atlas, Vercel

## Project Structure

```text
food-del-vercel/
├── admin/          # React + Vite Admin Dashboard
├── backend/        # Express + Mongoose + Stripe API (Vercel serverless ready)
├── frontend/       # React + Vite Customer Storefront
└── .github/        # Scheduled keep-alive ping workflow
```

## Local Setup & Running

### 1. Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB Atlas connection string (or local MongoDB)
- Stripe test secret key

### 2. Environment Variables
Create `.env` files using each folder's `.env.example`:

- `backend/.env`
  ```env
  JWT_SECRET=your_jwt_secret
  MONGODB_URI=your_mongodb_atlas_uri
  STRIPE_SECRET_KEY=your_stripe_secret_key
  FRONTEND_URL=http://localhost:5173
  ```
- `frontend/.env`
  ```env
  VITE_SERVER_URL=http://localhost:4000
  ```
- `admin/.env`
  ```env
  VITE_SERVER_URL=http://localhost:4000
  ```

### 3. Install & Start (3 Terminals)

1. **Backend** (`http://localhost:4000`):
   ```bash
   cd backend
   npm install
   npm start
   ```
2. **Customer Frontend** (`http://localhost:5173`):
   ```bash
   cd frontend
   npm install
   npm run dev -- --port 5173
   ```
3. **Admin Panel** (`http://localhost:5174`):
   ```bash
   cd admin
   npm install
   npm run dev -- --port 5174
   ```

## Testing Checkout & Promo Code

- **Promo code:** Register a brand-new customer account, add dishes to your cart, and apply **`FIRST200`** in `/cart` for 20% off your first order (up to `$200`).
- **Stripe test payment:** Use card `4242 4242 4242 4242`, any future expiry date, and any 3-digit CVC.

> **Portfolio / Demo Note:** This project runs Stripe in **test mode** for portfolio demonstration, and the Admin panel is left unauthenticated for easy reviewer access.
