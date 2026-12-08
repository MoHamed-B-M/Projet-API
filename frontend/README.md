# FORMA storefront

React 19 + TypeScript + Vite + Tailwind CSS v4 front end for the FORMA e-commerce API.

Run it from the repository root:

```bash
composer run dev
```

See the [root README](../README.md) for setup, demo accounts, and the API overview.

## Local commands

```bash
npm run dev      # Vite on http://127.0.0.1:3000, proxying /api to :8001
npm run build    # type-check + production build into dist/
npm run lint     # oxlint
npm run preview  # preview the production build
```

The API base URL is read from `VITE_API_URL` and defaults to `/api`, which the Vite dev server proxies to `http://127.0.0.1:8001`.
