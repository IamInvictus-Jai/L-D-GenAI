import { expenses, monthlyBudget, currency } from "./data.js";

// Read-only: expenses is never modified.
const sum = (items) => items.reduce((total, item) => total + item.amount, 0);
const categories = [...new Set(expenses.map((e) => e.category))];

export function getTotalExpenses() {
  return { total: sum(expenses), currency };
}

export function getCategoryExpenses(category) {
  const key = String(category).trim().toLowerCase();
  const matches = expenses.filter((e) => e.category === key);

  if (matches.length === 0) {
    return {
      found: false,
      category,
      message: "No expenses recorded for this category.",
      availableCategories: categories,
    };
  }
  return { found: true, category: key, total: sum(matches), count: matches.length, currency };
}

export function getExpenseBreakdown() {
  // Array.sort is stable, so ties keep first-appearance order (food before entertainment).
  const breakdown = categories
    .map((category) => {
      const items = expenses.filter((e) => e.category === category);
      return { category, total: sum(items), count: items.length };
    })
    .sort((a, b) => b.total - a.total);

  return { breakdown, highestCategory: breakdown[0].category, currency };
}

export function getBudgetStatus(proposedAmount) {
  const totalSpent = sum(expenses);
  const remaining = monthlyBudget - totalSpent;
  const status = { budget: monthlyBudget, totalSpent, remaining, overBudget: remaining < 0, currency };

  if (proposedAmount === undefined) return status;

  const remainingAfterPurchase = remaining - proposedAmount;
  return {
    ...status,
    proposedAmount,
    remainingAfterPurchase,
    withinBudget: remainingAfterPurchase >= 0,
    exceedsBy: Math.max(0, -remainingAfterPurchase),
  };
}
