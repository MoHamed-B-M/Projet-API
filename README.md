<p align="center">
  <img src="docs/screenshots/home.png" alt="FORMA storefront home page" width="100%" />
</p>

# FORMA

**FORMA** is an editorial e-commerce storefront with a Laravel JSON API and a React front end, kept in one repository and started with one command. It pairs a warm, considered visual identity with a practical commerce flow: browse, cart, checkout, orders, and role-based dashboards.

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#api-overview">API</a> ·
  <a href="#troubleshooting">Troubleshooting</a>
</p>

---

## Screenshots

| Home (desktop) | Product detail |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Product detail page](docs/screenshots/product-detail.png) |

| Catalogue | Collections |
| --- | --- |
| ![Products catalogue](docs/screenshots/products.png) | ![Categories page](docs/screenshots/categories.png) |

| Sign in | Home (mobile) |
| --- | --- |
| ![Login page](docs/screenshots/login.png) | ![Home page on mobile](docs/screenshots/home-mobile.png) |

> Screenshots were captured from a local run (`127.0.0.1:3000` + `127.0.0.1:8001`) against the seeded demo catalogue.

## Features

- **Editorial storefront** — React 19 + TypeScript + Vite + Tailwind CSS v4, with a custom paper/ink/clay design system (Fraunces display type, Instrument Sans UI type).
- **Complete shopping flow** — home, catalogue with filters/sort, product detail, cart drawer, checkout, account, and order history.
- **Laravel API** — JSON endpoints for auth, categories, products, and orders, backed by Eloquent resources.
- **Token authentication** — Laravel Sanctum personal access tokens for login/register/logout and protected routes.
- **Role-aware access** — `customer`, `vendor`, `manager`, and `admin` roles with route/policy protection and dedicated dashboards.
- **Seeded demo data** — ready-to-browse catalogue, images, and demo users/orders so the app feels real on first boot.
- **One-command local dev** — `php artisan dev` starts the API, queue listener, and Vite storefront together.
- **Polished motion** — CSS-driven reveals/stagger with a `prefers-reduced-motion` fallback.

## Tech stack

| Layer | Tools |
| --- | --- |
| Backend | PHP 8.3+, Laravel 13, Sanctum, SQLite (default), database queue/session/cache |
| Frontend | React 19, TypeScript, Vite 8, React Router, Zustand, Axios, Tailwind CSS v4 |
| Tooling | Composer scripts, PHPUnit, oxlint |

## Project structure

```text
.
├── app/                        # Laravel application code
│   ├── Http/Controllers/Api/   # Auth, products, categories, orders
│   ├── Http/Resources/         # API response shapes
│   └── Models/                 # User, Category, Product, Order, OrderItem
├── database/
│   ├── migrations/             # Schema (including product images)
│   └── seeders/                # Catalogue + demo users/orders
├── routes/api.php              # JSON API endpoints
├── frontend/                   # React storefront (Vite)
│   ├── src/components/         # Navbar, cart drawer, cards, UI primitives
│   ├── src/pages/              # Home, Products, ProductDetail, Cart, Checkout, ...
│   ├── src/lib/                # API client, stores, formatters
│   └── src/index.css           # Design tokens + motion layer
├── docs/
│   ├── postman/                # Postman collection
│   └── screenshots/            # README screenshots
└── composer.json               # setup / dev / build scripts
```

## Quick start

### Requirements

| Tool | Version |
| --- | --- |
| PHP | 8.3+ |
| Composer | 2.x |
| Node.js | 20+ |
| npm | 10+ |

SQLite is the default database, so no separate database server is required.

### Install and run

```bash
git clone https://github.com/MoHamed-B-M/Projet-API.git
cd Projet-API

composer run setup   # install deps, create .env, migrate & seed, build assets
composer run dev     # start API, queue listener, and Vite together
```

Open **http://127.0.0.1:3000**.

`composer run setup` copies `.env.example` to `.env` only when `.env` is missing, generates an app key, and runs migrations with seed data.

### What `composer run dev` starts

`php artisan dev` runs three processes side by side:

| Process | Command | URL |
| --- | --- | --- |
| `server` | `php artisan serve --host=127.0.0.1 --port=8001` | http://127.0.0.1:8001 |
| `queue` | `php artisan queue:listen` | — |
| `frontend` | `npm --prefix frontend run dev` (Vite) | http://127.0.0.1:3000 |

Vite proxies `/api` requests to the Laravel server, so the storefront talks to the API without extra CORS configuration during local development.

## Demo accounts

Seeded by `Database\\Seeders\\DatabaseSeeder`. Every account uses the password **`password`**.

| Role | Email | Access |
| --- | --- | --- |
| Customer | `customer@forma.shop` | Browse, cart, checkout, orders, account |
| Admin | `admin@admin.com` | Full access, admin dashboard |
| Manager | `manager@example.com` | Store management |
| Vendor | `vendor1@example.com` | Vendor dashboard |

The sign-in page also includes one-click buttons for the customer and admin demo accounts.

## API overview

All endpoints are under `/api`. Authenticated routes expect:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Notes |
| --- | --- | --- |
| POST | `/register` | Create a customer account, returns a token |
| POST | `/login` | Token login |
| POST | `/logout` | Revoke current token (auth) |
| GET | `/user` | Current user (auth) |
| GET | `/categories` | Categories with `products_count` |
| GET | `/categories/{category}` | Category detail |
| GET | `/products` | Filters: `category`, `search`, `sort`, `per_page` |
| GET | `/products/{product}` | Product detail |
| GET | `/orders` | Current customer's orders (auth) |
| POST | `/orders` | Place an order (auth, customer) |
| GET | `/orders/{order}` | Order detail (auth, owner/admin) |

`sort` accepts `latest` (default), `price_asc`, `price_desc`, `name`.

A ready-to-import Postman collection is included at `docs/postman/api-ecommerce.postman_collection.json`.

## Useful scripts

| Command | Effect |
| --- | --- |
| `composer run setup` | Full first-time install and build |
| `composer run dev` | API (`:8001`) + queue + Vite (`:3000`) |
| `composer run dev:frontend` | Storefront only (when the API is already running) |
| `composer run build` | Production build of the storefront |
| `npm --prefix frontend run lint` | Lint the storefront with oxlint |
| `php artisan test` | Run the Laravel test suite |

## Troubleshooting

### “Found another Vite dev process” / ports already in use

This usually means a previous `composer run dev` (or an orphaned `php artisan serve` / `queue:listen` / Vite process) is still running. Stop the old processes and remove the Vite lock, then start again.

```powershell
# Windows (PowerShell): stop whatever is holding the dev ports
Get-NetTCPConnection -LocalPort 3000,8001 -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# clear the Vite command lock
Remove-Item frontend\node_modules\.vite\lock\*.json -Force -ErrorAction SilentlyContinue
```

```bash
# macOS / Linux
lsof -ti:3000 -ti:8001 | xargs -r kill
rm -f frontend/node_modules/.vite/lock/*.json
```

> Tip: if you use an editor-integrated terminal/task runner, check for hidden background tasks too — they can keep `artisan queue:listen` alive after the visible terminal is closed.

### Frontend loads but API calls fail

- Confirm the API is running on `http://127.0.0.1:8001`.
- Confirm `.env` has `APP_URL=http://127.0.0.1:8001` and `FRONTEND_URL=http://127.0.0.1:3000`.
- If you changed env/config, run `php artisan config:clear`.

## Design notes

- **Palette** — warm paper, ink, terracotta clay, and muted olive; body text pairs are chosen for readable contrast.
- **Typography** — Fraunces for editorial display, Instrument Sans for UI.
- **Motion** — scroll-linked reveals, hero stagger, and drawer transitions, with reduced-motion support.
- **Imagery** — products use API-provided image URLs with a graceful fallback.

## License

MIT.
