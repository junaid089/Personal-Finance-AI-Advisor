import { useEffect, useState } from 'react';
import IncomeExpenseForm from '@/components/IncomeExpenseForm';
import BudgetTable from '@/components/BudgetTable';
import InvestmentIdeas from '@/components/InvestmentIdeas';
import { calculateBudgetPlan, generateInvestmentIdeas } from '@/lib/finance';
import { saveProfile, loadProfile, savePlan, loadPlan, saveIdeas, loadIdeas } from '@/lib/storage';
import type { Profile, BudgetPlan, InvestmentIdea } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Index() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plan, setPlan] = useState<BudgetPlan | null>(null);
  const [ideas, setIdeas] = useState<InvestmentIdea[] | null>(null);

  useEffect(() => {
    const storedProfile = loadProfile();
    const storedPlan = loadPlan();
    const storedIdeas = loadIdeas();
    if (storedProfile) setProfile(storedProfile);
    if (storedPlan) setPlan(storedPlan);
    if (storedIdeas) setIdeas(storedIdeas);
  }, []);

  const handleSubmit = (p: Profile) => {
    setProfile(p);
    saveProfile(p);
    const newPlan = calculateBudgetPlan(p);
    setPlan(newPlan);
    savePlan(newPlan);
    const newIdeas = generateInvestmentIdeas(p);
    setIdeas(newIdeas);
    saveIdeas(newIdeas);
  };

  const currency = profile?.currency ?? 'USD';

  const handleClear = () => {
    localStorage.clear();
    setProfile(null);
    setPlan(null);
    setIdeas(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-neutral-900 dark:to-neutral-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Personal Finance AI Advisor</h1>
          <p className="text-muted-foreground">
            Secure planner to analyze your data, suggest a 12-month budget with savings goals, and provide explainable ML-backed investment ideas.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <IncomeExpenseForm initialProfile={profile} onSubmit={handleSubmit} />

          <div className="space-y-6">
            <BudgetTable plan={plan} currency={currency} />
            <InvestmentIdeas ideas={ideas} />
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Data is stored locally in your browser. For cloud persistence and auth, enable Supabase in MGX and we’ll integrate it.
                  </p>
                  <Button variant="outline" className="!bg-transparent !hover:bg-transparent" onClick={handleClear}>Clear</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground">
          Built with React + shadcn-ui. Export your plan as CSV/JSON from the Budget Plan card.
        </footer>
      </div>
    </div>
  );
}