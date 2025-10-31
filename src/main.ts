import './index.css';
import type { Profile, BudgetPlan, InvestmentIdea } from '@/types';
import { calculateBudgetPlan, generateInvestmentIdeas, planToCSV, planToJSON, formatCurrency } from '@/lib/finance';
import { saveProfile, loadProfile, savePlan, loadPlan, saveIdeas, loadIdeas } from '@/lib/storage';

// Helpers
const $ = (id: string) => document.getElementById(id)! as HTMLElement;
const input = (id: string) => document.getElementById(id)! as HTMLInputElement;
const select = (id: string) => document.getElementById(id)! as HTMLSelectElement;

function sanitizeNumber(n: number): number {
  if (!isFinite(n) || isNaN(n)) return 0;
  return Math.max(0, n);
}
function clampRate(rate: number): number {
  if (!isFinite(rate) || isNaN(rate)) return 0.2;
  return Math.max(0, Math.min(rate, 1));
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

// State
let profile: Profile | null = null;
let plan: BudgetPlan | null = null;
let ideas: InvestmentIdea[] | null = null;

// Init from storage
function init() {
  const storedProfile = loadProfile();
  const storedPlan = loadPlan();
  const storedIdeas = loadIdeas();

  if (storedProfile) {
    profile = storedProfile;
  }
  if (storedPlan) {
    plan = storedPlan;
  }
  if (storedIdeas) {
    ideas = storedIdeas;
  }

  // Set defaults
  input('currency').value = profile?.currency ?? 'USD';
  input('income').value = String(profile?.monthlyIncome ?? 5000);
  input('fixed').value = String(profile?.fixedExpenses ?? 2000);
  input('variable').value = String(profile?.variableExpenses ?? 1000);
  input('debt').value = String(profile?.debtPayments ?? 200);
  input('savingsRate').value = String(Math.round((profile?.savingsTargetRate ?? 0.2) * 100));
  select('risk').value = profile?.riskTolerance ?? 'medium';
  input('age').value = String(profile?.age ?? 30);
  input('horizon').value = String(profile?.horizonYears ?? 10);

  renderPlan();
  renderIdeas();

  // Listeners
  $('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const p: Profile = {
      currency: input('currency').value.toUpperCase() || 'USD',
      monthlyIncome: sanitizeNumber(Number(input('income').value)),
      fixedExpenses: sanitizeNumber(Number(input('fixed').value)),
      variableExpenses: sanitizeNumber(Number(input('variable').value)),
      debtPayments: sanitizeNumber(Number(input('debt').value)),
      savingsTargetRate: clampRate(Number(input('savingsRate').value) / 100),
      riskTolerance: select('risk').value as Profile['riskTolerance'],
      age: sanitizeNumber(Number(input('age').value)),
      horizonYears: sanitizeNumber(Number(input('horizon').value)),
    };
    profile = p;
    saveProfile(p);

    const newPlan = calculateBudgetPlan(p);
    plan = newPlan;
    savePlan(newPlan);

    const newIdeas = generateInvestmentIdeas(p);
    ideas = newIdeas;
    saveIdeas(newIdeas);

    renderPlan();
    renderIdeas();
  });

  $('btn-export-csv').addEventListener('click', () => {
    if (!plan) return;
    const csv = planToCSV(plan, profile?.currency ?? 'USD');
    downloadFile(csv, 'text/csv', 'budget-plan.csv');
  });
  $('btn-export-json').addEventListener('click', () => {
    if (!plan) return;
    const json = planToJSON(plan);
    downloadFile(json, 'application/json', 'budget-plan.json');
  });
  $('btn-clear').addEventListener('click', () => {
    localStorage.clear();
    profile = null;
    plan = null;
    ideas = null;
    renderPlan();
    renderIdeas();
  });
}

function renderPlan() {
  const tbody = $('plan-table-body') as HTMLTableSectionElement;
  const notesDiv = $('plan-notes');
  tbody.innerHTML = '';
  notesDiv.innerHTML = '';
  if (!plan) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 8;
    td.className = 'py-3 text-gray-600 dark:text-gray-300';
    td.textContent = 'Fill in your profile and click "Analyze & Generate Plan" to see your budget.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  const currency = profile?.currency ?? 'USD';
  for (const m of plan.months) {
    const tr = document.createElement('tr');
    tr.className = 'border-b last:border-0';
    tr.innerHTML = `
      <td class="py-2 pr-3">${m.monthIndex}</td>
      <td class="py-2 pr-3">${formatCurrency(m.income, currency)}</td>
      <td class="py-2 pr-3">${formatCurrency(m.expenses, currency)}</td>
      <td class="py-2 pr-3">${formatCurrency(m.needsBudget, currency)}</td>
      <td class="py-2 pr-3">${formatCurrency(m.wantsBudget, currency)}</td>
      <td class="py-2 pr-3">${formatCurrency(m.savingsBudget, currency)}</td>
      <td class="py-2 pr-3 ${m.surplus < 0 ? 'text-red-600' : 'text-emerald-600'}">${formatCurrency(m.surplus, currency)}</td>
      <td class="py-2 pr-3">${formatCurrency(m.cumulativeSavings, currency)}</td>
    `;
    tbody.appendChild(tr);
  }
  if (plan.notes.length > 0) {
    const title = document.createElement('h3');
    title.className = 'font-semibold';
    title.textContent = 'Notes & Guidance';
    notesDiv.appendChild(title);
    const ul = document.createElement('ul');
    ul.className = 'list-disc pl-5 text-sm text-gray-600 dark:text-gray-300';
    for (const n of plan.notes) {
      const li = document.createElement('li');
      li.textContent = n;
      ul.appendChild(li);
    }
    notesDiv.appendChild(ul);
  }
}

function renderIdeas() {
  const container = $('ideas-container');
  container.innerHTML = '';
  if (!ideas || ideas.length === 0) {
    const p = document.createElement('p');
    p.className = 'text-gray-600 dark:text-gray-300';
    p.textContent = 'After generating your plan, you’ll see three investment ideas tailored to your profile with factor-by-factor explanations.';
    container.appendChild(p);
    return;
  }
  for (const idea of ideas) {
    const card = document.createElement('div');
    card.className = 'rounded-lg border p-4';
    const factorsList = idea.factors.map(
      (f) => `<li><span class="font-medium">${labelize(f.factor)}</span>: weight ${f.weight}, value ${f.value}, contribution ${f.contribution}. <span class="italic">${f.explanation ?? ''}</span></li>`
    ).join('');
    card.innerHTML = `
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-semibold">${idea.name}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-300">${idea.description}</p>
        </div>
        <div class="w-40">
          <div class="text-xs text-gray-600 dark:text-gray-300 mb-1">Score: ${idea.score}/100</div>
          <div class="h-2 bg-gray-200 dark:bg-neutral-800 rounded">
            <div class="h-2 rounded bg-blue-600" style="width: ${idea.score}%"></div>
          </div>
        </div>
      </div>
      <div class="mt-3">
        <p class="text-sm"><span class="font-medium">Risk Level:</span> ${capitalize(idea.riskLevel)}</p>
        <p class="text-sm mt-1"><span class="font-medium">Rationale:</span> ${idea.rationale}</p>
      </div>
      <div class="mt-3">
        <p class="font-medium text-sm">Explainability (factor contributions):</p>
        <ul class="list-disc pl-5 text-sm text-gray-600 dark:text-gray-300">
          ${factorsList}
        </ul>
      </div>
    `;
    container.appendChild(card);
  }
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

init();