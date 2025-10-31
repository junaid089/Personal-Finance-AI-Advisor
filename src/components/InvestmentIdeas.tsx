import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { InvestmentIdea } from '@/types';

type Props = {
  ideas: InvestmentIdea[] | null;
};

export default function InvestmentIdeas({ ideas }: Props) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>ML-Backed Investment Ideas (Explainable)</CardTitle>
      </CardHeader>
      <CardContent>
        {!ideas || ideas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            After generating your plan, you’ll see three investment ideas tailored to your profile with factor-by-factor explanations.
          </p>
        ) : (
          <div className="space-y-6">
            {ideas.map((idea) => (
              <div key={idea.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{idea.name}</h3>
                    <p className="text-sm text-muted-foreground">{idea.description}</p>
                  </div>
                  <div className="w-40">
                    <div className="text-xs text-muted-foreground mb-1">Score: {idea.score}/100</div>
                    <Progress value={idea.score} />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-sm"><span className="font-medium">Risk Level:</span> {capitalize(idea.riskLevel)}</p>
                  <p className="text-sm mt-1"><span className="font-medium">Rationale:</span> {idea.rationale}</p>
                </div>
                <div className="mt-3">
                  <p className="font-medium text-sm">Explainability (factor contributions):</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {idea.factors.map((f, i) => (
                      <li key={i}>
                        <span className="font-medium">{labelize(f.factor)}:</span>
                        {' '}weight {f.weight}, value {f.value}, contribution {f.contribution}.
                        {' '}<span className="italic">{f.explanation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function labelize(k: string): string {
  switch (k) {
    case 'surplusRatio': return 'Surplus Ratio';
    case 'debtRatio': return 'Debt Ratio';
    case 'risk': return 'Risk Tolerance';
    case 'horizonFactor': return 'Investment Horizon';
    default: return k;
  }
}
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}