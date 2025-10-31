import type { Profile, BudgetPlan, InvestmentIdea } from '@/types';

const KEY_PROFILE = 'pfai_profile';
const KEY_PLAN = 'pfai_plan';
const KEY_IDEAS = 'pfai_ideas';

export function saveProfile(profile: Profile) {
  localStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
}

export function loadProfile(): Profile | null {
  const raw = localStorage.getItem(KEY_PROFILE);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

export function savePlan(plan: BudgetPlan) {
  localStorage.setItem(KEY_PLAN, JSON.stringify(plan));
}

export function loadPlan(): BudgetPlan | null {
  const raw = localStorage.getItem(KEY_PLAN);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BudgetPlan;
  } catch {
    return null;
  }
}

export function saveIdeas(ideas: InvestmentIdea[]) {
  localStorage.setItem(KEY_IDEAS, JSON.stringify(ideas));
}

export function loadIdeas(): InvestmentIdea[] | null {
  const raw = localStorage.getItem(KEY_IDEAS);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as InvestmentIdea[];
  } catch {
    return null;
  }
}