# styler commerce app

Next.js App Router storefront and admin tools. The UI is written in JavaScript; data is stored in MongoDB through Mongoose. Product and size-chart images are uploaded to Cloudinary using short-lived server-signed upload parameters.

## Setup

1. Copy `.env.example` to `.env.local` and fill in MongoDB, auth, and Cloudinary credentials.
2. Use a MongoDB Atlas database or another replica-set-enabled MongoDB deployment. Order placement uses a transaction so stock, order, and user order history are updated together.
3. Run `npm install` and `npm run dev`.
4. Register an account at `/profile`.
5. Promote the account to admin using MongoDB Compass or `mongosh`:

    ```js
    db.users.updateOne(
        { email: "admin@example.com" },
        { $set: { role: "admin" } },
    );
    ```

6. Sign out and back in, then open `/admin` to add products and manage orders.

`AUTH_SECRET` should be a long random value. Keep `.env.local` out of source control. The session cookie is HTTP-only and signed; passwords are hashed with bcrypt. Admin APIs check the current database role. The provided checkout records orders as pending and uses cash on delivery; it does not collect online payments.

## Data/API overview

- `User`: role, name, email, password hash, address, phone, image, and order references.
- `Product`: category, title, price, stock quantity, colors, sizes, Cloudinary image URLs, description, and optional size-chart image URL.
- `Order`: user, delivery address, item snapshots, total, date, and `Pending | Confirmed | Shipping | Delivered` status.
- `OrderItem`: product reference, quantity, unit price and calculated line total.

Public product endpoints: `GET /api/products`, `GET /api/products/:id`. Admin-only product endpoints: `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id`. Signed-in customers can use `GET/POST /api/orders`; admins can read `GET /api/admin/orders` and update status with `PATCH /api/admin/orders/:id`.
