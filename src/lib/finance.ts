import type { Profile, BudgetPlan, BudgetMonth, InvestmentIdea, InvestmentFactor, RiskTolerance } from '@/types';

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const round = (v: number, d = 2) => Number(v.toFixed(d));

export function calculateBudgetPlan(profile: Profile): BudgetPlan {
  const {
    monthlyIncome: income,
    fixedExpenses,
    variableExpenses,
    debtPayments,
    savingsTargetRate = 0.2,
  } = profile;

  const targetNeedsCap = income * 0.5; // 50%
  const targetWantsCap = income * 0.3; // 30%
  const targetSavingsMin = income * savingsTargetRate; // e.g., 20%

  // Recommended budgets aligned with 50/30/20 while respecting user's inputs
  const recommendedNeeds = Math.max(fixedExpenses, Math.min(targetNeedsCap, income));
  const recommendedWants = Math.min(variableExpenses, targetWantsCap);
  // Debt payments are treated as obligations outside the 50/30/20 bucket
  const baseSpend = recommendedNeeds + recommendedWants + debtPayments;
  const remaining = income - baseSpend;

  const recommendedSavings = round(Math.max(0, Math.max(targetSavingsMin, remaining)));
  const finalSurplus = round(income - (recommendedNeeds + recommendedWants + debtPayments + recommendedSavings));

  const notes: string[] = [];

  if (fixedExpenses > targetNeedsCap) {
    notes.push(
      `Needs exceed 50% target by ${formatCurrency(fixedExpenses - targetNeedsCap, profile.currency)}. Consider negotiating bills or housing adjustments.`
    );
  }
  if (variableExpenses > targetWantsCap) {
    notes.push(
      `Wants exceed 30% target by ${formatCurrency(variableExpenses - targetWantsCap, profile.currency)}. Consider reducing discretionary spending.`
    );
  }
  if (recommendedSavings < targetSavingsMin) {
    notes.push(
      `Savings below your target of ${Math.round(savingsTargetRate * 100)}%. Aim to increase savings by ${formatCurrency(targetSavingsMin - recommendedSavings, profile.currency)}.`
    );
  }
  if (debtPayments > 0) {
    notes.push(`Debt payments total ${formatCurrency(debtPayments, profile.currency)}. Prioritize high-interest debt payoff as part of savings.`);
  }
  if (finalSurplus < 0) {
    notes.push(`Budget is negative by ${formatCurrency(Math.abs(finalSurplus), profile.currency)}. Reduce wants, reassess needs, or increase income.`);
  } else if (finalSurplus > 0) {
    notes.push(`You have a monthly surplus of ${formatCurrency(finalSurplus, profile.currency)}. Consider directing surplus to savings or investments.`);
  }

  const months: BudgetMonth[] = [];
  let cumulativeSavings = 0;
  for (let i = 1; i <= 12; i++) {
    cumulativeSavings = round(cumulativeSavings + recommendedSavings);
    months.push({
      monthIndex: i,
      income: round(income),
      expenses: round(fixedExpenses + variableExpenses + debtPayments),
      needsBudget: round(recommendedNeeds),
      wantsBudget: round(recommendedWants),
      savingsBudget: round(recommendedSavings),
      surplus: round(finalSurplus),
      cumulativeSavings,
    });
  }

  return { months, notes };
}

export function formatCurrency(amount: number, currency = 'USD', locale = 'en-US'): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  } catch {
    return `$${round(amount)}`;
  }
}

function rtWeight(rt: RiskTolerance): number {
  switch (rt) {
    case 'low':
      return 0.25;
    case 'medium':
      return 0.55;
    case 'high':
      return 0.85;
  }
}

function baseFeatures(profile: Profile) {
  const income = profile.monthlyIncome;
  const expenses = profile.fixedExpenses + profile.variableExpenses + profile.debtPayments;
  const surplusRatio = clamp(income > 0 ? (income - expenses) / income : 0, -1, 1);
  const debtRatio = clamp(income > 0 ? profile.debtPayments / income : 0, 0, 1);
  const horizonFactor = clamp(profile.horizonYears / 30, 0, 1);
  const ageFactor = clamp((65 - profile.age) / 65, 0, 1);
  const risk = rtWeight(profile.riskTolerance);
  return { surplusRatio, debtRatio, horizonFactor, ageFactor, risk };
}

// Compute a score and factor contributions for a given weighting schema
function scoreWithFactors(base: { [k: string]: number }, weights: { [k: string]: number }, bias = 50): { score: number; factors: InvestmentFactor[] } {
  let s = bias;
  const factors: InvestmentFactor[] = [];
  for (const key of Object.keys(weights)) {
    const weight = weights[key];
    const value = base[key] ?? 0;
    const contribution = weight * value;
    s += contribution;
    factors.push({ factor: key, weight: round(weight, 3), value: round(value, 3), contribution: round(contribution, 3) });
  }
  s = clamp(s, 0, 100);
  return { score: round(s), factors };
}

export function generateInvestmentIdeas(profile: Profile): InvestmentIdea[] {
  const base = baseFeatures(profile);

  // Idea catalogs by risk tolerance
  const lowIdeas = [
    {
      id: 'hysa',
      name: 'High-Yield Savings Account (HYSA)',
      description: 'FDIC-insured savings to store emergency funds and short-term goals.',
      riskLevel: 'low' as RiskTolerance,
      weights: {
        // Favor if surplus is small (negative weight on surplusRatio), debt is high, and low risk tolerance
        surplusRatio: -20,
        debtRatio: 25,
        risk: -15,
        horizonFactor: -10,
      },
      bias: 60,
      rationale:
        'HYSA provides liquidity and safety. It scores higher when surplus is limited, debt is elevated, or risk tolerance is low.',
    },
    {
      id: 'treasury-ladder',
      name: 'US Treasury Ladder (3/6/12 months)',
      description: 'Staggered maturities for cash management with government-backed safety.',
      riskLevel: 'low' as RiskTolerance,
      weights: {
        risk: -20,
        debtRatio: 10,
        horizonFactor: -5,
        surplusRatio: 5,
      },
      bias: 55,
      rationale:
        'A Treasury ladder manages short-term cash with low risk, suitable for conservative profiles or near-term goals.',
    },
    {
      id: 'short-bond-etf',
      name: 'Short-Term Investment-Grade Bond ETF',
      description: 'Diversified short-duration bonds for modest yield with limited interest-rate risk.',
      riskLevel: 'low' as RiskTolerance,
      weights: {
        risk: -10,
        horizonFactor: -5,
        surplusRatio: 5,
        debtRatio: -5,
      },
      bias: 50,
      rationale:
        'Short-duration bonds offer moderate stability; best for conservative investors with short horizons.',
    },
  ];

  const mediumIdeas = [
    {
      id: '60-40-etf',
      name: 'Balanced 60/40 ETF',
      description: 'Diversified stock/bond mix aiming for smoother returns over time.',
      riskLevel: 'medium' as RiskTolerance,
      weights: {
        risk: 10,
        horizonFactor: 15,
        surplusRatio: 10,
        debtRatio: -10,
      },
      bias: 55,
      rationale: 'Balanced allocation suits mid-range risk tolerance and medium to long horizons.',
    },
    {
      id: 'target-date',
      name: 'Target-Date Fund near horizon',
      description: 'Glidepath strategy that reduces risk as the target date approaches.',
      riskLevel: 'medium' as RiskTolerance,
      weights: {
        risk: 10,
        horizonFactor: 20,
        surplusRatio: 5,
        debtRatio: -10,
      },
      bias: 52,
      rationale: 'Automatically adjusts risk over time, aligning with your investment horizon.',
    },
    {
      id: 'dividend-etf',
      name: 'Dividend-Focused Equity ETF',
      description: 'Equities emphasizing cash yields with potential for income and growth.',
      riskLevel: 'medium' as RiskTolerance,
      weights: {
        risk: 15,
        horizonFactor: 10,
        surplusRatio: 10,
        debtRatio: -5,
      },
      bias: 50,
      rationale: 'Dividend strategy fits moderate risk profiles and surplus-positive budgets.',
    },
  ];

  const highIdeas = [
    {
      id: 'broad-index-dca',
      name: 'Broad-Market Index ETF (DCA)',
      description: 'Low-cost, diversified equity exposure with dollar-cost averaging.',
      riskLevel: 'high' as RiskTolerance,
      weights: {
        risk: 25,
        horizonFactor: 25,
        surplusRatio: 15,
        debtRatio: -15,
      },
      bias: 55,
      rationale: 'Equities suit higher risk tolerance with longer horizons; DCA helps manage volatility.',
    },
    {
      id: 'small-cap-tilt',
      name: 'Small-Cap Tilt ETF (satellite)',
      description: 'Complement core portfolio with a small-cap exposure for potential higher returns.',
      riskLevel: 'high' as RiskTolerance,
      weights: {
        risk: 20,
        horizonFactor: 20,
        surplusRatio: 10,
        debtRatio: -10,
      },
      bias: 48,
      rationale: 'Satellite exposure increases growth potential for risk-tolerant investors.',
    },
    {
      id: 'emerging-markets',
      name: 'Emerging Markets ETF (small allocation)',
      description: 'Diversify globally with small allocation to EM stocks; higher volatility.',
      riskLevel: 'high' as RiskTolerance,
      weights: {
        risk: 20,
        horizonFactor: 15,
        surplusRatio: 10,
        debtRatio: -15,
      },
      bias: 45,
      rationale: 'EM adds diversification and return potential; suitable as a small satellite position.',
    },
  ];

  const catalog = profile.riskTolerance === 'low' ? lowIdeas : profile.riskTolerance === 'medium' ? mediumIdeas : highIdeas;

  const ideas: InvestmentIdea[] = catalog.map((idea) => {
    const { score, factors } = scoreWithFactors(base, idea.weights as Record<string, number>, idea.bias);
    const explainedFactors: InvestmentFactor[] = factors.map((f) => ({
      ...f,
      explanation: explainFactor(f, profile),
    }));
    return {
      id: idea.id,
      name: idea.name,
      description: idea.description,
      riskLevel: idea.riskLevel,
      score,
      factors: explainedFactors,
      rationale: idea.rationale,
    };
  });

  // Sort by score descending and pick top 3
  ideas.sort((a, b) => b.score - a.score);
  return ideas.slice(0, 3);
}

function explainFactor(f: InvestmentFactor, profile: Profile): string {
  switch (f.factor) {
    case 'surplusRatio':
      return `Surplus ratio ${(profile.monthlyIncome - (profile.fixedExpenses + profile.variableExpenses + profile.debtPayments)) / Math.max(profile.monthlyIncome, 1) >= 0 ? 'improves' : 'reduces'} suitability by ${f.contribution}.`;
    case 'debtRatio':
      return `Debt ratio impacts liquidity needs; contribution ${f.contribution} reflects prioritizing safer assets if debt is high.`;
    case 'risk':
      return `Your risk tolerance adjusts the score by ${f.contribution}.`;
    case 'horizonFactor':
      return `Longer investment horizons contribute ${f.contribution} towards growth-oriented strategies.`;
    default:
      return `Factor ${f.factor} contributes ${f.contribution}.`;
  }
}

// Export helpers
export function planToCSV(plan: BudgetPlan, currency = 'USD'): string {
  const header = [
    'Month',
    'Income',
    'Expenses',
    'NeedsBudget',
    'WantsBudget',
    'SavingsBudget',
    'Surplus',
    'CumulativeSavings',
  ].join(',');
  const rows = plan.months.map((m) =>
    [
      m.monthIndex,
      m.income,
      m.expenses,
      m.needsBudget,
      m.wantsBudget,
      m.savingsBudget,
      m.surplus,
      m.cumulativeSavings,
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function planToJSON(plan: BudgetPlan): string {
  return JSON.stringify(plan, null, 2);
}