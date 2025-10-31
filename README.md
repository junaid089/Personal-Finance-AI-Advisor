# Personal Finance AI Advisor (Vanilla Frontend)

A secure planner that analyzes user data to suggest a 12-month budget plan, savings goals, and ML-backed investment ideas with explainable insights.

This iteration removes React and replaces the frontend with vanilla HTML + TypeScript. The build still uses Vite + Tailwind to bundle static assets. Data persists in localStorage by default.

## Key Features

- Income/expenses profile input (currency, income, fixed/variable expenses, debt payments, savings target, risk tolerance, age, horizon)
- 12-month budget plan following needs/wants/savings targets with guidance notes
- Savings goals and monthly surplus estimation
- 3 investment ideas matched to risk tolerance with explainable factor contributions
- Export budget plan to CSV and JSON
- LocalStorage persistence by default; optional Supabase integration for auth + cloud storage (enable in MGX)
- Accessible, responsive UI (vanilla HTML/CSS with Tailwind)

## Explainable ML Approach

Transparent scoring model per idea:
- Factors: surplusRatio, debtRatio, risk tolerance, investment horizon
- Each idea defines weights per factor and a bias
- Score = clamp(bias + Σ(weight_i * value_i), 0, 100)
- UI shows factor contributions and a rationale

## Tech Stack

- Frontend: Vanilla HTML + TypeScript, Tailwind CSS
- Bundler: Vite
- Storage: localStorage (default)
- Optional backend: Supabase (auth + DB) if enabled in MGX

Note: The originally requested Python/Django/Flask backend is not part of this MGX demo. You can pair this frontend with your own API later.

## Project Structure (frontend-relevant)

- `index.html` — App shell and layout
- `src/main.ts` — Vanilla TS logic (form handling, plan computation, ideas, exports)
- `src/lib/finance.ts` — Budget computation, ideas generation, export helpers
- `src/lib/storage.ts` — LocalStorage helpers
- `src/types.ts` — Shared types
- `src/index.css` — Tailwind styles

React files from the earlier iteration remain in the repo but are unused by the current entry (`/src/main.ts`). They can be removed in a future cleanup PR.

## Usage

1. Fill your profile in the form (income, expenses, debt, savings target, risk tolerance, age, horizon, currency).
2. Click “Analyze & Generate Plan”.
3. Review the 12-month budget table and notes.
4. Export the plan via CSV or JSON.

## Development

Install, lint, build:
```bash
pnpm i
pnpm run lint
pnpm run build
```

The app entry script is `index.html` -> `/src/main.ts`.

## Docker (static build)

```dockerfile
# Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm i --frozen-lockfile
COPY . .
RUN pnpm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build & run:
```bash
docker build -t personal-finance-ai-advisor .
docker run -p 8080:80 personal-finance-ai-advisor
```

## GitHub Push

SSH key name: mgx-deploy

If you need to (re)add the key:
- Public key: run `cat ~/.ssh/id_ed25519.pub` (we also printed it during the session)
- Add in GitHub:
  - Repo Settings -> Deploy keys -> Add key -> paste the public key -> check “Allow write access”
  - OR Account Settings -> SSH and GPG keys -> New SSH key -> paste the public key

Commands to push:
```bash
git add .
git commit -m "refactor: replace React with vanilla HTML/TS frontend"
git push -u origin main
```

If SSH still fails, switch to HTTPS + PAT:
```bash
git remote set-url origin https://USERNAME:PAT@github.com/junaid089/Personal-Finance-AI-Advisor.git
git push -u origin main
```

## Optional: Supabase Integration

- In MGX, click the Supabase button (top-right) to enable and connect a project.
- Then we can persist profiles/plans/ideas and add user auth with RLS.

## Testing & Agile Notes

- Unit tests: add Vitest for `finance.ts` functions, including explainability outputs.
- E2E: add Playwright/Cypress for form → plan → export flow.
- Agile: iterate in small increments; we already delivered MVP without React to meet your preference.