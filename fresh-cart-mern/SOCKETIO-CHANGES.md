# Socket.IO integration changes

This update is based on the uploaded Fresh Cart project.

## What changed

- Socket.IO connections are authenticated with the existing JWT.
- The server verifies the token and checks that the user account still exists.
- The server assigns the private `user:<id>` room from the verified token. It does not trust a user ID supplied by the browser.
- The frontend reconnects cleanly when the signed-in account changes and supports an optional `VITE_SOCKET_URL` for separate frontend/backend hosting.
- When a new order arrives, the app now dispatches the `order:new` browser event. The vendor dashboard already listens for this event and reloads its orders, so new orders appear without manually refreshing.
- Order status updates continue to refresh the customer and vendor order views.

## Dependencies

The uploaded project already lists `socket.io` in the server dependencies and `socket.io-client` in the client dependencies. You do not need to install them again unless your local `node_modules` folders are missing.

## Run locally (Windows PowerShell)

Terminal 1:

```powershell
cd fresh-cart-mern\server
Copy-Item .env.example .env   # only the first time
npm install
npm run dev
```

Set a private, long random value for `JWT_SECRET` in `server/.env`. Make sure MongoDB is running and `MONGO_URI` is correct.

Terminal 2:

```powershell
cd fresh-cart-mern\client
Copy-Item .env.example .env   # only the first time
npm install
npm run dev
```

Open `http://localhost:5173`. In local development, the Vite proxy forwards `/socket.io` to the backend on port 5000.

## Quick test

1. Sign in as a vendor in one browser window.
2. Sign in as a customer in another browser/incognito window.
3. Place an order as the customer.
4. The vendor should receive a new-order toast and the vendor dashboard should refresh its order list.
5. Update the order status as the vendor. The customer order page should refresh with the new status.

The backend JavaScript files passed `node --check`. Full browser/build testing requires installing the npm dependencies and running the app against a working MongoDB instance.
