import { tool } from "langchain";
import * as z from "zod";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
} from "./logic.js";

const note = "Amounts are in INR and cover one simulated month.";

// Wraps a business function: logs one line per execution and returns JSON text.
function makeTool(name, description, schema, run) {
  return tool(
    async (input) => {
      console.log(`[tool] ${name} ${JSON.stringify(input)}`);
      return JSON.stringify(run(input));
    },
    { name, description: `${description} ${note}`, schema }
  );
}

export const tools = [
  makeTool(
    "get_total_expenses",
    "Returns the total amount spent across all categories. Use for questions like 'how much have I spent?'.",
    z.object({}),
    () => getTotalExpenses()
  ),
  makeTool(
    "get_category_expenses",
    "Returns the total spent in one category, or a not-found result listing the recorded categories. Use when the user asks about a specific category such as food or rent.",
    z.object({
      category: z.string().describe("One expense category, e.g. food, travel, shopping"),
    }),
    ({ category }) => getCategoryExpenses(category)
  ),
  makeTool(
    "get_expense_breakdown",
    "Returns spending grouped by category, sorted highest first, with the highest category. Use to find where money goes or to ground saving suggestions.",
    z.object({}),
    () => getExpenseBreakdown()
  ),
  makeTool(
    "get_budget_status",
    "Returns the monthly budget, total spent and remaining balance. To check whether a purchase fits, pass proposedAmount; the tool then also returns remainingAfterPurchase, withinBudget and exceedsBy.",
    z.object({
      proposedAmount: z
        .number()
        .positive()
        .finite()
        .optional()
        .describe("Optional purchase amount in INR to test against the remaining budget"),
    }),
    ({ proposedAmount }) => getBudgetStatus(proposedAmount)
  ),
];
