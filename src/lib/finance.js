import { monthOf, shiftMonth, monthLabel } from "./utils";

export function accountBalances(accounts, txns) {
  const map = {};
  accounts.forEach((a) => (map[a.id] = Number(a.initial) || 0));
  for (const t of txns) {
    if (t.type === "income") {
      if (t.accountId in map) map[t.accountId] += t.amount;
    } else if (t.type === "expense") {
      if (t.accountId in map) map[t.accountId] -= t.amount;
    } else if (t.type === "transfer") {
      if (t.accountId in map) map[t.accountId] -= t.amount;
      if (t.toAccountId in map) map[t.toAccountId] += t.amount;
    }
  }
  return map;
}

export function totals(txns) {
  let income = 0;
  let expense = 0;
  for (const t of txns) {
    if (t.type === "income") income += t.amount;
    else if (t.type === "expense") expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

export const inMonth = (txns, ym) => txns.filter((t) => monthOf(t.date) === ym);

export function monthlySeries(txns, endYm, n = 6) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const ym = shiftMonth(endYm, -i);
    const { income, expense, net } = totals(inMonth(txns, ym));
    out.push({ key: ym, label: monthLabel(ym, true), income, expense, net });
  }
  return out;
}

export function categoryBreakdown(txns, cats, type = "expense") {
  const map = {};
  for (const t of txns) {
    if (t.type !== type) continue;
    map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
  }
  const total = Object.values(map).reduce((a, b) => a + b, 0);
  return Object.entries(map)
    .map(([id, value]) => {
      const c = cats.find((x) => x.id === id) || { name: "Lainnya", color: "#94a3b8", icon: "📦" };
      return { id, name: c.name, color: c.color, icon: c.icon, value, share: total ? value / total : 0 };
    })
    .sort((a, b) => b.value - a.value);
}

export function budgetProgress(budgets, cats, txns, ym) {
  const monthTx = inMonth(txns, ym);
  return budgets
    .map((b) => {
      const cat = cats.find((c) => c.id === b.categoryId);
      if (!cat) return null;
      const spent = monthTx.filter((t) => t.type === "expense" && t.categoryId === b.categoryId).reduce((s, t) => s + t.amount, 0);
      const ratio = b.amount ? spent / b.amount : 0;
      return { ...b, cat, spent, ratio, remaining: b.amount - spent };
    })
    .filter(Boolean)
    .sort((a, b) => b.ratio - a.ratio);
}
