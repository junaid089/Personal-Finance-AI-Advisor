import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import type { Profile, RiskTolerance } from '@/types';

type Props = {
  initialProfile?: Profile | null;
  onSubmit: (profile: Profile) => void;
};

export default function IncomeExpenseForm({ initialProfile, onSubmit }: Props) {
  const [currency, setCurrency] = useState(initialProfile?.currency ?? 'USD');
  const [monthlyIncome, setMonthlyIncome] = useState<number>(initialProfile?.monthlyIncome ?? 5000);
  const [fixedExpenses, setFixedExpenses] = useState<number>(initialProfile?.fixedExpenses ?? 2000);
  const [variableExpenses, setVariableExpenses] = useState<number>(initialProfile?.variableExpenses ?? 1000);
  const [debtPayments, setDebtPayments] = useState<number>(initialProfile?.debtPayments ?? 200);
  const [savingsTargetRate, setSavingsTargetRate] = useState<number>(initialProfile?.savingsTargetRate ?? 0.2);
  const [riskTolerance, setRiskTolerance] = useState<RiskTolerance>(initialProfile?.riskTolerance ?? 'medium');
  const [age, setAge] = useState<number>(initialProfile?.age ?? 30);
  const [horizonYears, setHorizonYears] = useState<number>(initialProfile?.horizonYears ?? 10);

  useEffect(() => {
    // keep fields consistent if initialProfile changes
    if (initialProfile) {
      setCurrency(initialProfile.currency);
      setMonthlyIncome(initialProfile.monthlyIncome);
      setFixedExpenses(initialProfile.fixedExpenses);
      setVariableExpenses(initialProfile.variableExpenses);
      setDebtPayments(initialProfile.debtPayments);
      setSavingsTargetRate(initialProfile.savingsTargetRate ?? 0.2);
      setRiskTolerance(initialProfile.riskTolerance);
      setAge(initialProfile.age);
      setHorizonYears(initialProfile.horizonYears);
    }
  }, [initialProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: Profile = {
      currency,
      monthlyIncome: sanitizeNumber(monthlyIncome),
      fixedExpenses: sanitizeNumber(fixedExpenses),
      variableExpenses: sanitizeNumber(variableExpenses),
      debtPayments: sanitizeNumber(debtPayments),
      savingsTargetRate: clampRate(savingsTargetRate),
      riskTolerance,
      age: sanitizeNumber(age),
      horizonYears: sanitizeNumber(horizonYears),
    };
    onSubmit(profile);
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Your Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} placeholder="USD" />
            </div>
            <div>
              <Label htmlFor="income">Monthly Income</Label>
              <Input id="income" type="number" min={0} value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="fixed">Fixed Expenses (Needs)</Label>
              <Input id="fixed" type="number" min={0} value={fixedExpenses} onChange={(e) => setFixedExpenses(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="variable">Variable Expenses (Wants)</Label>
              <Input id="variable" type="number" min={0} value={variableExpenses} onChange={(e) => setVariableExpenses(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="debt">Debt Payments</Label>
              <Input id="debt" type="number" min={0} value={debtPayments} onChange={(e) => setDebtPayments(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="savingsRate">Savings Target Rate (%)</Label>
              <Input id="savingsRate" type="number" min={0} max={100} value={Math.round(savingsTargetRate * 100)} onChange={(e) => setSavingsTargetRate(Number(e.target.value) / 100)} />
            </div>
            <div>
              <Label>Risk Tolerance</Label>
              <Select value={riskTolerance} onValueChange={(v) => setRiskTolerance(v as RiskTolerance)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select risk tolerance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" min={0} value={age} onChange={(e) => setAge(Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="horizon">Investment Horizon (years)</Label>
              <Input id="horizon" type="number" min={0} value={horizonYears} onChange={(e) => setHorizonYears(Number(e.target.value))} />
            </div>
          </div>
          <Button type="submit" className="w-full">Analyze & Generate Plan</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function sanitizeNumber(n: number): number {
  if (!isFinite(n) || isNaN(n)) return 0;
  return Math.max(0, n);
}

function clampRate(rate: number): number {
  if (!isFinite(rate) || isNaN(rate)) return 0.2;
  return Math.max(0, Math.min(rate, 1));
}