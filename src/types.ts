export type RiskTolerance = 'low' | 'medium' | 'high';

export interface Profile {
  currency: string; // e.g., 'USD'
  monthlyIncome: number;
  fixedExpenses: number; // Needs (rent/mortgage, utilities, insurance)
  variableExpenses: number; // Wants (discretionary)
  debtPayments: number; // Monthly debt payments (loans/credit cards)
  savingsTargetRate?: number; // e.g., 0.2 for 20%
  riskTolerance: RiskTolerance;
  age: number;
  horizonYears: number; // Investment horizon in years
}

export interface BudgetMonth {
  monthIndex: number; // 1..12
  income: number;
  expenses: number;
  needsBudget: number;
  wantsBudget: number;
  savingsBudget: number;
  surplus: number;
  cumulativeSavings: number;
}

export interface BudgetPlan {
  months: BudgetMonth[];
  notes: string[];
}

export interface InvestmentFactor {
  factor: string;
  weight: number;
  value: number;
  contribution: number;
  explanation?: string;
}

export interface InvestmentIdea {
  id: string;
  name: string;
  description: string;
  riskLevel: RiskTolerance;
  score: number; // 0-100
  factors: InvestmentFactor[];
  rationale: string;
}