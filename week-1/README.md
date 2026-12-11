# Week 1 — Gemini SDK, LangChain, Tavily and AI Agents

Week 1 covers calling an LLM from Express with the Gemini SDK, structuring calls with LangChain, adding web search with Tavily, and building agents that use custom tools.

| # | Assignment | Endpoint | Default port | Primary concept | Keys needed |
| --- | --- | --- | --- | --- | --- |
| 01 | [Customer Support Assistant](01-customer-support/) | `POST /support/reply` | 3001 | Gemini SDK | Gemini only |
| 02 | [Interview Evaluator](02-interview-evaluator/) | `POST /interview/evaluate` | 3002 | LangChain | Gemini only |
| 03 | [Career Research Assistant](03-career-research/) | `POST /career/analyze` | 3003 | Tavily | Gemini + Tavily |
| 04 | [University Helpdesk](04-university-helpdesk/) | `POST /helpdesk/chat` | 3004 | Custom tool | Gemini only |
| 05 | [Expense Assistant](05-expense-assistant/) | `POST /expenses/chat` | 3005 | Multiple custom tools | Gemini only |
| 06 | [Shopping Advisor](06-shopping-advisor/) | `POST /shopping/chat` | 3006 | Internal + external tools | Gemini + Tavily |

## Running any assignment

1. `cd` into the assignment folder, for example `cd 01-customer-support`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your own keys (`GEMINI_API_KEY`, and `TAVILY_API_KEY` for 03 and 06). Never commit `.env`.
4. Run `npm start`.
5. Send the requests in `requests.http` (VS Code with the REST Client extension, or any HTTP client).

For the agent assignments (03–06), each executed tool call is printed in the server terminal as a `[tool] ...` line. If a question produces no `[tool]` line, the agent did not use a tool.
