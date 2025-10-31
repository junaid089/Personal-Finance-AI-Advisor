# Personal Finance AI Advisor (Frontend Demo)

A secure planner that analyzes user data to suggest a 12-month budget plan, savings goals, and ML-backed investment ideas with explainable insights. This MVP is built as a React + shadcn-ui web app on MGX, using client-side storage (localStorage) by default. Optional Supabase integration can be enabled in MGX for cloud persistence and user authentication.

## Key Features

- Income/expenses profile input (currency, income, fixed/variable expenses, debt payments, savings target, risk tolerance, age, horizon)
- 12-month budget plan following needs/wants/savings targets with guidance notes
- Savings goals and monthly surplus estimation
- 3 investment ideas matched to risk tolerance with explainable factor contributions
- Export budget plan to CSV and JSON
- LocalStorage persistence by default; optional Supabase integration for auth + cloud storage
- Accessible, responsive UI with shadcn-ui

## Explainable ML Approach

We use a transparent scoring model per idea:
- Factors: surplusRatio, debtRatio, risk tolerance, investment horizon
- Each idea defines weights per factor and a bias
- Score is computed as: `score = clamp(bias + Σ(weight_i * value_i), 0, 100)`
- For each idea, the UI lists factor-by-factor contributions and a rationale
- This approach is interpretable and easily auditable

## Tech Stack

Frontend:
- React + Vite + TypeScript
- shadcn-ui + Tailwind CSS
- @tanstack/react-query (available in template)

Storage:
- Default: localStorage in the browser (no server required)
- Optional: Supabase (auth + database + storage) — enable via MGX’s Supabase button

Note: The requested backend stack (Python/Django/Flask, PostgreSQL/MySQL) is not implemented in this MGX demo. If you want a server backend, you can integrate API endpoints later (see “Backend Integration” below).

## Project Structure

- `src/pages/Index.tsx` — Main page orchestrating the flow
- `src/components/IncomeExpenseForm.tsx` — Profile input form
- `src/components/BudgetTable.tsx` — 12-month plan table + CSV/JSON exports
- `src/components/InvestmentIdeas.tsx` — Ideas with explainability
- `src/lib/finance.ts` — Budget computation, ideas generation, export helpers
- `src/lib/storage.ts` — LocalStorage helpers
- `src/types.ts` — Shared TypeScript interfaces and types
- `index.html` — Updated title/meta

## Usage

1. Fill your profile in the left card (income, expenses, debt, savings target, risk tolerance, age, horizon, currency).
2. Click “Analyze & Generate Plan”.
3. Review the 12-month budget table and notes.
4. Export the plan via CSV or JSON.
5. Review investment ideas with factor contributions.

## Optional: Supabase Integration

- In MGX, click the Supabase button (top-right) to enable and connect a project.
- Once enabled, we can:
  - Store profiles/plans/ideas in the database
  - Add user authentication
  - Build edge functions for computations if needed
- Supabase docs: https://docs.mgx.dev/integrations/supabase

## Backend Integration (Python/Django/Flask, PostgreSQL/MySQL)

This frontend can consume REST/GraphQL APIs when you implement your backend. Suggested endpoints:
- `POST /api/analyze` — Input profile, return budget plan + ideas
- `GET /api/plan/:id` — Fetch saved plan
- `POST /api/plan` — Save plan
- `GET /api/ideas/:id` — Fetch ideas

Suggested schema (PostgreSQL/MySQL):
- `profiles(id, user_id, currency, income, fixed_expenses, variable_expenses, debt_payments, savings_target_rate, risk_tolerance, age, horizon_years, created_at)`
- `plans(id, profile_id, months_json, notes_json, created_at)`
- `ideas(id, profile_id, ideas_json, created_at)`

Security:
- Use HTTPS, JWT/OAuth2 for auth
- Validate inputs server-side
- Apply RLS policies if using Supabase

## Docker

A simple Docker setup for the built static app:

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

## Testing & Agile Notes

- Unit tests: add Vitest + React Testing Library for `finance.ts` computations and explainability outputs
- E2E: use Playwright or Cypress to verify form -> plan -> export flow
- Agile: iterative development with small increments; prioritize MVP features first; add backend/auth later

## Development

Install, lint, build:
```bash
pnpm i
pnpm run lint
pnpm run build
```

Preview (already running on MGX; do not run again):
```bash
pnpm run dev
```

## Export

- CSV: “Export CSV” button downloads `budget-plan.csv`
- JSON: “Export JSON” button downloads `budget-plan.json`

## GitHub

We will push this project to your repository:
- Remote: `git@github.com:junaid089/Personal-Finance-AI-Advisor.git`
- Ensure SSH is configured on this environment (ssh keys + access to the repo)
- Commands we use:
```bash
git init
git add .
git commit -m "feat: initial Personal Finance AI Advisor (frontend demo)"
git branch -M main
git remote add origin git@github.com:junaid089/Personal-Finance-AI-Advisor.git
git push -u origin main
```

## Notes

- Data stays in your browser with localStorage by default
- No crypto recommendations by default
- For cloud persistence and user auth, enable Supabase in MGX