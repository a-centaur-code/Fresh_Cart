# Fresh Cart — MERN + Socket.IO

A Vite + React storefront for fresh fruits, vegetables, and sprouts, backed by Express, MongoDB/Mongoose, JWT authentication, and Socket.IO order notifications.

## Features

- Customer and vendor registration/login with bcrypt password hashing and JWT-protected APIs.
- Product catalogue with search, category and price filters, sorting, and pagination.
- Cart persisted in browser local storage and checkout with server-side price/stock validation.
- Vendor product management and vendor-specific order views.
- Live order notifications/status updates through JWT-authenticated Socket.IO connections. The server derives the private user room from the verified token; the browser never chooses its own room.
- Demo data seeding that preserves existing records (it does not wipe the database).

## Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally, or a MongoDB connection string

## Setup

### 1. Backend

Open a terminal:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET`. Keep `.env` private.

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Ensure MongoDB is running, then:

```bash
npm run seed   # optional: adds demo accounts/products without deleting existing data
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/socket.io` to the backend.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | customer@fresh.com | customer123 |
| Vendor | vendor@fresh.com | vendor123 |
| Vendor | vendor2@fresh.com | vendor123 |

Change demo passwords before deploying. These credentials are only for local development.

## Important configuration

Backend `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fruits-veggies
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Frontend `client/.env`:

```env
VITE_API_URL=/api
# Optional when frontend and backend are hosted on different origins:
# VITE_SOCKET_URL=http://localhost:5000
```

In local development, Socket.IO uses the Vite `/socket.io` proxy automatically. A new-order event refreshes the vendor dashboard, and status updates refresh both customer and vendor order views.

Do not put secrets in `client/.env`; Vite exposes `VITE_*` values to browser code.

## Scripts

- Backend: `npm run dev`, `npm start`, `npm run seed`
- Frontend: `npm run dev`, `npm run build`, `npm run preview`

## Project layout

```text
fresh-cart-mern/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── socket.js
│   │   ├── seed.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── App.jsx
    │   ├── api.js
    │   ├── socket.js
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Before production

This is a learning/starter project, not a production-hardened commerce system. Add payment processing, input/rate limiting, stronger validation, transactional stock reservation, secure cookie-based token storage, image uploads, logging/monitoring, and deployment-specific CORS settings before public launch.
