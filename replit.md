# Kavita's Kitchen — E-commerce Platform

## Project Overview

Full-stack homemade Indian food e-commerce website. Sells snacks (mathari, namak pare, bhujia, khakra, etc.), sweets (besan laddoo, barfi, gujiya, etc.), and pickles (aam ka achar, etc.).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (`artifacts/kavitas-kitchen`)
- **Backend**: Express 5 (`artifacts/api-server`)
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **API spec**: OpenAPI (`lib/api-spec/openapi.yaml`)
- **API codegen**: Orval → generates hooks (`lib/api-client-react`) and Zod schemas (`lib/api-zod`)
- **Payments**: Razorpay (test mode)
- **Auth**: JWT admin auth stored in localStorage as `kavita_admin_token`
- **Session**: Per-browser UUID stored in localStorage as `kavita_session_token`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Frontend Pages

- `/` — Homepage with hero, categories, featured products, testimonials
- `/products` — All products with search, category filter, price filter
- `/products/:id` — Product detail with images, reviews, add to cart/wishlist
- `/cart` — Cart with quantity controls, order summary
- `/checkout` — Razorpay payment checkout
- `/order-confirmation/:id` — Order success with status tracker
- `/wishlist` — Saved products
- `/admin/login` — Admin login (password: `kavita@admin2024`)
- `/admin/dashboard` — Store stats + recent orders
- `/admin/products` — List, edit, delete products
- `/admin/products/new` — Add new product
- `/admin/products/:id/edit` — Edit product
- `/admin/orders` — All orders with status updates

## API Routes

- `GET /api/products` — List products (filter: category, search, minPrice, maxPrice)
- `GET /api/products/featured` — Featured/best-seller products
- `GET /api/products/:id` — Product detail
- `POST /api/products` — Create product (admin)
- `PUT /api/products/:id` — Update product (admin)
- `DELETE /api/products/:id` — Delete product (admin)
- `GET /api/categories` — List categories
- `GET /api/cart?sessionToken=...` — Get cart
- `POST /api/cart` — Add to cart
- `PUT /api/cart/:cartItemId` — Update cart item qty
- `DELETE /api/cart/:cartItemId` — Remove from cart
- `GET /api/orders` — List all orders (admin)
- `POST /api/orders` — Create order + Razorpay order
- `GET /api/orders/:id` — Get order
- `PUT /api/orders/:id/status` — Update order status (admin)
- `POST /api/orders/verify-payment` — Verify Razorpay payment signature
- `GET /api/reviews/:productId` — Get reviews
- `POST /api/reviews/:productId` — Create review
- `GET /api/wishlist?sessionToken=...` — Get wishlist
- `POST /api/wishlist` — Add to wishlist
- `DELETE /api/wishlist/:productId?sessionToken=...` — Remove from wishlist
- `POST /api/admin/login` — Admin login → JWT
- `GET /api/store/summary` — Store stats (admin)
- `GET /api/store/recent-orders` — Recent orders (admin)

## Important Notes

- After running codegen (`pnpm --filter @workspace/api-spec run codegen`), fix `lib/api-zod/src/index.ts` to only contain `export * from "./generated/api"` — orval adds duplicate type exports that cause TS2308 errors
- Admin JWT stored in localStorage as `kavita_admin_token`
- `orders/verify-payment` route must be registered BEFORE `orders/:id` in Express to avoid route conflicts
- In test mode without real Razorpay keys, payment verification is bypassed (test_sig accepted)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
