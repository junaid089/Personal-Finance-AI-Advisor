MVP Plan (Personal Finance AI Advisor)
Goal: Client-side secure planner (React/shadcn-ui) to input income/expenses, generate a 12-month budget plan with savings goals, and suggest 3 ML-backed investment ideas with explainable scoring. Export CSV/JSON. LocalStorage persistence. Optional Supabase later.

Files to create (8 total):
1) src/types.ts
   - Types: RiskTolerance, Profile, BudgetMonth, BudgetPlan, InvestmentFactor, InvestmentIdea
   - Shared across components

2) src/lib/finance.ts
   - Budget calculation: 12-month plan using needs/wants/savings targeting and user inputs
   - Notes generation (guidance, warnings)
   - Investment ideas: 3 ideas with explainable factor contributions and scores based on user profile
   - Export helpers: toCSV(plan), toJSON(plan)

3) src/lib/storage.ts
   - LocalStorage persistence helpers for profile, plan, ideas

4) src/components/IncomeExpenseForm.tsx
   - User input form for income, expenses, debt, savings target, risk tolerance, age, horizon, currency
   - Validations and submit handler

5) src/components/BudgetTable.tsx
   - Render 12-month plan table with Needs/Wants/Savings/Surplus/Cumulative Savings
   - Export CSV/JSON buttons

6) src/components/InvestmentIdeas.tsx
   - Render 3 ML-backed ideas with score, progress bar, and factor-by-factor explainability

7) src/pages/Index.tsx
   - Main page orchestrating form -> plan + ideas
   - Uses storage.ts to load/save
   - Layout, notes, and actions

8) README.md
   - Full project details, features, explainability, usage, export, optional Supabase, Docker, testing & agile notes, GitHub push instructions

Edits:
- index.html: Update title/OG tags to "Personal Finance AI Advisor" and ensure meta tags.

Relationships:
- Index.tsx imports and composes IncomeExpenseForm, BudgetTable, InvestmentIdeas
- finance.ts operates on Profile -> BudgetPlan & InvestmentIdea[]
- storage.ts saves/loads Profile/Plan/Ideas
- BudgetTable supports export via finance.ts helpers
- All shared types in types.ts

Assumptions:
- Currency default USD, locale en-US
- Investment universe excludes crypto by default; focuses on HYSA/Treasuries/ETFs
- LocalStorage used unless Supabase is enabled by user