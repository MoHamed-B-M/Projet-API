# FORMA

An editorial e-commerce storefront with a Laravel API and a React front end, living in one repository and started with a single command.

- **API** — Laravel 13 + Sanctum token auth, products, categories, orders, roles (admin / vendor / manager / customer).
- **Storefront** — React 19 + TypeScript + Vite + Tailwind CSS v4, custom design system, CSS-only scroll motion.

```text
composer run dev   →   Laravel API  http://127.0.0.1:8001
                       Storefront   http://127.0.0.1:3000
```

---

## Requirements

| Tool     | Version |
| -------- | ------- |
| PHP      | 8.3+    |
| Composer | 2.x     |
| Node.js  | 20+     |
| npm      | 10+     |

The app uses SQLite by default, so no database server is needed.

## Quick start

```bash
git clone <repository-url> ecommerce
cd ecommerce

composer run setup   # install PHP + JS deps, create .env, migrate & seed, build assets
composer run dev     # start API, queue listener, and Vite together
```

Then open **http://127.0.0.1:3000**.

`composer run setup` is idempotent-ish: it copies `.env.example` to `.env` only if `.env` is missing, generates a key, and re-runs migrations with `--seed`.

## What `composer run dev` starts

`php artisan dev` runs three processes side by side:

| Process     | Command                                              | URL                     |
| ----------- | ---------------------------------------------------- | ----------------------- |
| `server`    | `php artisan serve --host=127.0.0.1 --port=8001`      | http://127.0.0.1:8001   |
| `queue`     | `php artisan queue:listen`                           | —                       |
| `frontend`  | `npm --prefix frontend run dev` (Vite)               | http://127.0.0.1:3000   |

Vite proxies every `/api` request to the Laravel server, so the front end talks to the API without CORS setup. The default Laravel Vite plugin is disabled inside this command because the storefront has its own Vite instance.

### Fixing "Found another Vite dev process"

Vite 8 keeps a lock per project and refuses to start a second dev server. That error means a previous `composer run dev` is still alive — usually in another terminal, or left behind after a window/editor was closed. Stop the old processes and free the ports:

```powershell
# Windows (PowerShell)
Get-NetTCPConnection -LocalPort 3000,8001 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
Remove-Item frontend\node_modules\.vite\lock\*.json -Force -ErrorAction SilentlyContinue
```

```bash
# macOS / Linux
lsof -ti tcp:3000 -ti tcp:8001 | xargs -r kill
rm -f frontend/node_modules/.vite/lock/*.json
```

`--bypass-lock` only silences the check. With `strictPort` enabled, Vite still cannot bind `:3000` while the old server is running.

## Demo accounts

Seeded by `DatabaseSeeder`. Every account uses the password **`password`**.

| Role     | Email                    | Can do                                   |
| -------- | ------------------------ | ---------------------------------------- |
| Customer | `customer@forma.shop`    | Browse, cart, checkout, orders, account  |
| Admin    | `admin@admin.com`        | Everything, admin dashboard              |
| Manager  | `manager@example.com`    | Store management                         |
| Vendor   | `vendor1@example.com`    | Vendor dashboard                         |

The sign-in page has one-click buttons that fill the customer and admin credentials.

## Project structure

```text
.
├── app/                     Laravel application code
│   ├── Http/Controllers/Api  Auth, products, categories, orders
│   ├── Http/Resources        API shapes (ProductResource, …)
│   └── Models                User, Category, Product, Order, OrderItem
├── database/
│   ├── migrations            Schema, including products.image
│   └── seeders               Catalogue + demo users/orders
├── routes/api.php            All JSON endpoints
├── frontend/                 Storefront (React + Vite)
│   ├── src/components        Navbar, CartDrawer, ProductCard, Footer, UI
│   ├── src/pages             Home, Products, ProductDetail, Cart, Checkout, …
│   ├── src/lib               API client, Zustand stores, formatters
│   └── src/index.css         Design tokens + motion layer
└── composer.json             setup / dev / build scripts
```

## API overview

All endpoints are under `/api`. Authenticated routes expect `Authorization: Bearer <token>`.

| Method | Endpoint               | Notes                                        |
| ------ | ---------------------- | -------------------------------------------- |
| POST   | `/register`            | Create a customer account, returns a token   |
| POST   | `/login`               | Token login                                  |
| POST   | `/logout`              | Revoke current token                         |
| GET    | `/user`                | Current user                                 |
| GET    | `/categories`          | Categories with `products_count`             |
| GET    | `/products`            | Filters: `category`, `search`, `sort`, `per_page` |
| GET    | `/products/{product}`  | Product detail                               |
| GET    | `/orders`              | Customer's orders (auth)                     |
| POST   | `/orders`              | Place an order (auth, customer)              |
| GET    | `/orders/{order}`      | Order detail (auth, owner or admin)          |

`sort` accepts `latest` (default), `price_asc`, `price_desc`, `name`.

## Scripts

| Command                     | Effect                                             |
| --------------------------- | -------------------------------------------------- |
| `composer run setup`        | Full first-time install and build                   |
| `composer run dev`          | API (`:8001`) + queue + Vite (`:3000`)              |
| `composer run dev:frontend` | Storefront only, if the API is already running      |
| `composer run build`        | Production build of the storefront into `frontend/dist` |
| `npm --prefix frontend run lint` | Lint the storefront with oxlint                |
| `php artisan test`          | Laravel test suite                                  |

## Design notes

- **Palette** — warm paper (`#f6f1e7`), ink, terracotta clay, muted olive; all body text pairs meet WCAG AA contrast.
- **Type** — Fraunces for display, Instrument Sans for UI.
- **Motion** — scroll-linked reveals via `animation-timeline: view()` with a static fallback, a hero load stagger, an announcement marquee, and drawer transitions built on `@starting-style`. Everything collapses under `prefers-reduced-motion`.
- **Imagery** — products carry their own `image` URL from the API, with an initials fallback when one is missing.

## License

MIT.
