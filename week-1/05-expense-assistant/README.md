# AI Smart Expense Assistant

A small Express backend with a LangChain agent (Gemini) that answers questions about one simulated month of spending, reports the remaining budget and gives suggestions grounded in the data. All numbers are computed in plain JavaScript (`src/logic.js`) and exposed to the agent through four independent custom tools. The model never does arithmetic.

All amounts are in INR. The data is read-only: the agent cannot add or change expenses.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `GEMINI_API_KEY` to your own key. Keep `.env` out of Git. No Tavily key is needed.

## Run

```bash
npm start      # node src/server.js
npm run dev    # node --watch src/server.js (restarts on file changes)
```

The server listens on `PORT` (default `3005`).

## Endpoint

### `POST /expenses/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | Required, not blank |

Example request:

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

Status codes:

| Status | Meaning | Example body |
| --- | --- | --- |
| 200 | Answer generated | `{ "response": "Shopping is your highest spending category at INR 5,500. You have spent INR 13,500 of your INR 20,000 budget, leaving INR 6,500." }` |
| 400 | `prompt` missing, not a string or blank | `{ "error": "A non-empty prompt is required" }` |
| 400 | Request body is not valid JSON | `{ "error": "Malformed JSON body" }` |
| 502 | Agent call failed or returned an empty answer | `{ "error": "AI service failed" }` |

Only the final answer text is returned. Tool calls and tool output are never sent to the client.

## Tool contracts

| Name | Input | Output |
| --- | --- | --- |
| `get_total_expenses` | none (`{}`) | `{ total, currency }` |
| `get_category_expenses` | `category: string` | `{ found: true, category, total, count, currency }` or `{ found: false, category, message, availableCategories }` |
| `get_expense_breakdown` | none (`{}`) | `{ breakdown: [{ category, total, count }], highestCategory, currency }`, sorted by total descending |
| `get_budget_status` | `proposedAmount?: number` (positive, finite) | `{ budget, totalSpent, remaining, overBudget, currency }`; with `proposedAmount` also `{ proposedAmount, remainingAfterPurchase, withinBudget, exceedsBy }` |

Category matching ignores case and surrounding spaces. An unknown category returns a not-found result with the recorded categories, so the agent says no expenses are recorded instead of reporting zero.

`proposedAmount` is an optional extension of the brief's budget tool. It lets a question such as "Can I spend another INR 8,000?" be answered with exact arithmetic done in JavaScript (remaining 6,500 - 8,000 = -1,500, so the purchase exceeds the budget by 1,500) rather than by the model.

Where two categories tie (food and entertainment at 2,200, travel and utilities at 1,800), the breakdown keeps first-appearance order from the data, so output is deterministic.

## Reference values

| Category | Amount (INR) |
| --- | ---: |
| Food | 2,200 |
| Travel | 1,800 |
| Shopping | 5,500 |
| Entertainment | 2,200 |
| Utilities | 1,800 |
| **Total** | **13,500** |
| **Remaining budget** (of 20,000) | **6,500** |

## Tool execution in the terminal

Every real tool execution logs one line in the server terminal with the tool name and its input:

```
[tool] get_expense_breakdown {}
[tool] get_budget_status {}
[tool] get_budget_status {"proposedAmount":8000}
[tool] get_category_expenses {"category":"rent"}
```

A combined question produces several lines. If a question produces no `[tool]` line, the agent did not use a tool.

## Testing

Open `requests.http` in VS Code with the REST Client extension and click "Send Request" above each request. It contains the seven acceptance prompts from the brief, the combined example prompt and an empty prompt. Start the server first and watch the terminal for the `[tool]` lines.

Recorded live responses for every request, with the server's tool log, are in [docs/sample-runs.md](docs/sample-runs.md).

## Screenshots

Postman screenshots of the acceptance prompts from the brief, in `docs/evidences/`:

| # | Prompt | Result | Screenshot |
| --- | --- | --- | --- |
| 01 | How much have I spent? | 200, INR 13,500 | [01-total.png](docs/evidences/01-total.png) |
| 02 | How much did I spend on food? | 200, INR 2,200 | [02-food.png](docs/evidences/02-food.png) |
| 03 | Which category is highest? | 200, shopping (INR 5,500) | [03-highest-category.png](docs/evidences/03-highest-category.png) |
| 04 | How much budget remains? | 200, INR 6,500 of 20,000 | [04-remaining-budget.png](docs/evidences/04-remaining-budget.png) |
| 05 | Can I spend another INR 8,000? | 200, exceeds budget by INR 1,500 | [05-proposed-purchase.png](docs/evidences/05-proposed-purchase.png) |
| 06 | How can I reduce expenses? | 200, suggestions based on the actual breakdown | [06-grounded-suggestions.png](docs/evidences/06-grounded-suggestions.png) |

Tool execution: [07-terminal-tool-log.png](docs/evidences/07-terminal-tool-log.png) shows the server terminal with the `[tool]` line for each prompt, including `get_budget_status {"proposedAmount":8000}` for the purchase check.

The unknown-category prompt ("How much did I spend on rent?" answers that no expenses are recorded for rent) is recorded in [docs/sample-runs.md](docs/sample-runs.md).
