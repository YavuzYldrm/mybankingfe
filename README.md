# MyBanking Frontend

Tailwind-powered Vue 3 SPA that consumes the MyBanking backend. Authentication, role-aware dashboards, account listings, and fund transfers are all wired to the API you already built.

## Getting Started

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173. Update `.env.local` with `VITE_API_BASE_URL` pointing at your backend.

## Available Scripts

- `npm run dev` – Vite dev server with hot module reload.
- `npm run build` – Type-checks with `vue-tsc` and outputs a production build to `dist/`.
- `npm run preview` – Serves the production bundle locally.
- `npm run test:unit` – Runs unit tests with Vitest.
- `npm run lint` – ESLint with Vue + TypeScript rules.

## Tech Stack

- Vue 3 + `<script setup>` + TypeScript
- Pinia for state management
- Vue Router for SPA navigation
- Axios for API requests
- Tailwind CSS for styling
- Vite for bundling, Vitest for tests

## Project Structure

```
src/
  components/
  services/
  stores/
  views/
  assets/
```

- `components/layouts/AppShell.vue`: Shared layout with sidebar + header.
- `services/`: API clients (`accounts`, `transfers`, etc.).
- `stores/`: Pinia stores (`auth`, `accounts`, `transfers`).
- `views/`: Route-level pages (login, overview, transfer).

## API Configuration

Set these in `.env.local`:

```
VITE_API_BASE_URL=http://localhost:3000
```

Token persistence lives in `auth` store (localStorage). Logout clears all cached account data.

## Styling

Tailwind utilities replace scoped CSS. Edit global tokens in `src/assets/main.css` or extend Tailwind in `tailwind.config.js`.

## Notes

- Generic Overview is read-only; only personal Overview lets you deposit/withdraw.
- Transfer form posts `{ fromAccountId, toAccountNumber, amount }`.
- Build output and node_modules are ignored via `.gitignore`.
