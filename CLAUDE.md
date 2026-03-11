# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projects

This repo contains two things:
1. **`electrostock/`** — the main React application (inventory management for an electrical supply store)
2. **Root-level skills config** — Claude Code agent skills via the Vercel Labs Skills ecosystem

---

## ElectroStock App

### Dev Commands

```bash
cd electrostock
npm run dev      # start dev server (Vite)
npm run build    # production build
npm run lint     # ESLint
npm run preview  # preview production build
```

### Stack

- React 19 + Vite 7
- React Router v7 (flat routes, no nested layout wrappers in the router)
- Tailwind CSS v4 via `@tailwindcss/vite` plugin — no `tailwind.config.js`, just `@import "tailwindcss"` in `src/index.css`
- All brand colors applied via inline `style` props: sidebar `#1e3a5f`, accent/primary `#2563eb`

### Architecture

All routes are flat in `App.jsx`. Every authenticated page imports `Layout` from `src/components/Layout.jsx` and wraps its content manually — there is no layout route in the router.

```
src/
  App.jsx              Routes: / → /login, /login, /dashboard, /productos, /stock, /precios, /reportes
  components/
    Layout.jsx         Fixed sidebar (w-60) + sticky header + <main> slot via {children}
  pages/
    Login.jsx          Auth form → navigate('/dashboard')
    Dashboard.jsx      KPI stat cards
    Productos.jsx      Product catalog with add/edit modal
    Stock.jsx          Stock levels, filtering by status
    Precios.jsx        Pricing management
    Reportes.jsx       Reports view
  data/
    products.js        Shared in-memory data + pure utility functions
```

### Data layer (`src/data/products.js`)

All data lives in-memory (no backend). Key exports:
- `initialProducts` — array of product objects (`id`, `nombre`, `catId`, `subcatId`, `costo`, `stock`, `stockMin`, `pctPropio`, `ultimaAct`)
- `categories` / `subcategories` — taxonomy with markup percentages
- `getEffectivePct(product)` — resolves markup %, precedence: `pctPropio` > subcategory `pctExtra` > category `pct`
- `calcVenta(costo, pct)` — computes sale price
- `fmt(n)` — formats currency as `$1.234` (locale `es-AR`)
- `stockStatus(p)` — returns `'ok'` | `'bajo'` | `'sin-stock'`

---

## Skills Config (root)

Skills are managed via `npx skills` CLI and locked in `skills-lock.json`. Skills live in `.agents/skills/<skill-name>/SKILL.md`.

```bash
npx skills find [query]    # search
npx skills add <package>   # install
npx skills check           # check for updates
npx skills update          # update
```

Installed: `chrome-devtools` (browser automation via Chrome DevTools MCP), `find-skills` (discover skills).
