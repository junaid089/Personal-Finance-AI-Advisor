import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import type { BudgetPlan } from '@/types';
import { planToCSV, planToJSON, formatCurrency } from '@/lib/finance';

type Props = {
  plan: BudgetPlan | null;
  currency: string;
};

export default function BudgetTable({ plan, currency }: Props) {
  if (!plan) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>12-Month Budget Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Fill in your profile and click "Analyze & Generate Plan" to see your budget.</p>
        </CardContent>
      </Card>
    );
  }

  const handleExportCSV = () => {
    const csv = planToCSV(plan, currency);
    downloadFile(csv, 'text/csv', 'budget-plan.csv');
  };
  const handleExportJSON = () => {
    const json = planToJSON(plan);
    downloadFile(json, 'application/json', 'budget-plan.json');
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="flex items-center justify-between">
        <CardTitle>12-Month Budget Plan</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" className="!bg-transparent !hover:bg-transparent" onClick={handleExportCSV}>Export CSV</Button>
          <Button variant="outline" className="!bg-transparent !hover:bg-transparent" onClick={handleExportJSON}>Export JSON</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Income</TableHead>
                <TableHead>Expenses</TableHead>
                <TableHead>Needs</TableHead>
                <TableHead>Wants</TableHead>
                <TableHead>Savings</TableHead>
                <TableHead>Surplus</TableHead>
                <TableHead>Cumulative Savings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.months.map((m) => (
                <TableRow key={m.monthIndex}>
                  <TableCell>{m.monthIndex}</TableCell>
                  <TableCell>{formatCurrency(m.income, currency)}</TableCell>
                  <TableCell>{formatCurrency(m.expenses, currency)}</TableCell>
                  <TableCell>{formatCurrency(m.needsBudget, currency)}</TableCell>
                  <TableCell>{formatCurrency(m.wantsBudget, currency)}</TableCell>
                  <TableCell>{formatCurrency(m.savingsBudget, currency)}</TableCell>
                  <TableCell className={m.surplus < 0 ? 'text-red-600' : 'text-emerald-600'}>
                    {formatCurrency(m.surplus, currency)}
                  </TableCell>
                  <TableCell>{formatCurrency(m.cumulativeSavings, currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {plan.notes.length > 0 && (
          <div className="mt-4 space-y-2">
            <h3 className="font-semibold">Notes & Guidance</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {plan.notes.map((n, i) => (<li key={i}>{n}</li>))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function downloadFile(content: string, mime: string, filename: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  a.remove();
}