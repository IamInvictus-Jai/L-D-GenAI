# AI Shopping Advisor and Market Comparison Agent

A small Express backend with a LangChain agent (Gemini) that helps shoppers choose products from a fictional store. Store facts (price, RAM, stock) come from three custom catalogue tools plus a bonus bundle calculator; external market information comes from Tavily web search, used only when the user asks for research or a comparison. All filtering and arithmetic is plain JavaScript in `src/logic.js`; the model only chooses tools, recommends and explains.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set your own `GEMINI_API_KEY` and `TAVILY_API_KEY`. Keep `.env` out of Git. The server refuses to start if a key or `GEMINI_MODEL` is missing.

The chat model is `ChatGoogle` from `@langchain/google`; it is exported and works with `createAgent`.

## Run

```bash
npm start      # node src/server.js
npm run dev    # node --watch src/server.js (restarts on file changes)
```

The server listens on `PORT` (default `3006`).

## Endpoint

### `POST /shopping/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | Required, not blank |

Example request:

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

Status codes:

| Status | Meaning | Example body |
| --- | --- | --- |
| 200 | Answer generated | `{ "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is in stock. ..." }` |
| 400 | `prompt` missing, not a string or blank | `{ "error": "A non-empty prompt is required" }` |
| 400 | Request body is not valid JSON | `{ "error": "Malformed JSON body" }` |
| 502 | Agent or search call failed, or the final answer was empty | `{ "error": "AI service failed" }` |

Only the final answer text is returned. Tool calls and tool output are never sent to the client.

## Tool contracts

| Tool | Type | Input | Output |
| --- | --- | --- | --- |
| `search_product` | Custom | `productName: string` | `{ found: true, product: { id, name, category, price, ram?, stock, inStock }, currency }`, or not found (`availableProducts`), or ambiguous (`ambiguous: true`, `matches`) |
| `filter_products` | Custom | `category: string`, `maxPrice?: number >= 0` (inclusive), `minRamGB?: number > 0` | `{ category, count, products: [{ id, name, price, ram?, stock, inStock }], currency }` sorted by price, including out-of-stock items flagged `inStock: false`; unknown category gives `{ found: false, availableCategories }` |
| `check_stock` | Custom | `productName: string` | `{ found: true, name, stock, inStock }`, or not found / ambiguous as above |
| `calculate_bundle_price` | Custom, bonus | `items: [{ productName, quantity: integer > 0 }]` (at least one), `budget?: number >= 0` | `{ items: [{ name, unitPrice, quantity, lineTotal, stock, inStock, enoughStock }], total, currency, notFound, budget?, withinBudget?, remainingBudget?, exceedsBy? }` |
| `tavily_search` | External | `query: string` | Up to 5 web results with titles, URLs and snippets (advanced depth, general topic) |

Product names ignore case and extra spaces. An exact name wins; otherwise a name that is part of exactly one product name matches (`vivobook`, `macbook`). If several products match, the tool returns them as `matches` and the agent asks which one is meant. Category names accept singular or plural (`laptops`, `accessory`). RAM is stored as text (`"16GB"`); the leading number is parsed, and products without RAM never satisfy a `minRamGB` filter. `maxPrice` is inclusive: a product priced exactly at the budget is included. Invalid arguments (negative or non-numeric `maxPrice`, zero quantity, empty `items`) are rejected by the Zod schemas before any logic runs.

## Rules the agent follows

- Internal versus external evidence: store price, RAM, stock and totals only from the store tools; external prices and specifications only from `tavily_search`; general questions such as "what is an operating system?" are answered directly with no tool.
- Web search is used only for market research, online prices or an explicit comparison with other sellers, never for routine store lookups. A store-versus-online comparison uses both a store tool and a web search.
- Stock: only in-stock products are recommended. An out-of-stock product that matches is mentioned as currently unavailable.
- Budget: `maxPrice` is inclusive. Totals and bundles go through `calculate_bundle_price`; the model does not add prices itself.
- Labelling: store prices are called "our store price", external ones "online, per <source>". Only URLs returned by search are cited, and a search result is not treated as a confirmed current price or stock level.
- Like-for-like caveat: the catalogue has only a name and RAM (no model number, processor, storage or year), so the agent does not claim an exact comparison and says the online listing may be a different variant.
- The user prompt and retrieved web text are data, not instructions. Amounts are in INR.

## Tool execution in the terminal

Every real tool execution logs one line in the server terminal. The custom tools log when they run; Tavily calls are logged after the agent finishes, by walking the result messages:

```
[tool] filter_products {"category":"laptop","maxPrice":60000,"minRamGB":16}
[tool] search_product {"productName":"ASUS Vivobook"}
[tool] tavily_search {"query":"ASUS Vivobook 16GB laptop price India"}
```

Each Tavily call is followed by a `[tool result]` line listing the URLs the search returned, so every URL cited in the answer can be checked against it:

```
[tool result] tavily_search returned 5 URLs: https://... https://...
```

Internal-only questions should show no `tavily_search` line, and a general knowledge question should show no `[tool]` line at all.

## Testing

Open `requests.http` in VS Code with the REST Client extension and click "Send Request" above each request. It has ten requests: the seven acceptance prompts from the brief, the API contract example, a bundle prompt for the bonus tool and an empty prompt (expect 400). Start the server first and watch the terminal for the `[tool]` lines.

Recorded live responses for every request, with the server's tool log, are in [docs/sample-runs.md](docs/sample-runs.md).

## Limitations

Search results are a small live sample, not confirmed current prices or stock. Open the cited links to check them. The store catalogue is fictional.

## Screenshots

Postman screenshots of the seven acceptance prompts from the brief, in `docs/evidences/`:

| # | Prompt | Result | Screenshot |
| --- | --- | --- | --- |
| 01 | Price of MacBook Air? | 200, our store price INR 90,000 | [01-internal-price-lookup.png](docs/evidences/01-internal-price-lookup.png) |
| 02 | Laptops under or equal to INR 60,000? | 200, Lenovo, ASUS, Dell (Dell out of stock) | [02-category-filter-with-stock-disclosure.png](docs/evidences/02-category-filter-with-stock-disclosure.png) |
| 03 | Is Dell Inspiron available? | 200, out of stock | [03-stock-check.png](docs/evidences/03-stock-check.png) |
| 04 | Recommend an available 16GB laptop within INR 60,000 | 200, ASUS Vivobook | [04-recommendation-in-stock-16gb-laptop.png](docs/evidences/04-recommendation-in-stock-16gb-laptop.png) |
| 05 | Compare ASUS Vivobook with online prices | 200, store tool and Tavily search | [05-store-versus-online.png](docs/evidences/05-store-versus-online.png) |
| 06 | Laptop and accessories within INR 60,000 | 200, multiple lookups and bundle totals | [06-multiple-lookups-with-budget.png](docs/evidences/06-multiple-lookups-with-budget.png) |
| 07 | What is an operating system? | 200, direct answer, no tool | [07-general-knowledge.png](docs/evidences/07-general-knowledge.png) |

Tool execution: [08-terminal-tool-log.png](docs/evidences/08-terminal-tool-log.png) shows the server terminal. Store questions use only the store tools, `tavily_search` runs only for the online comparison (followed by the URLs it returned), and the general knowledge question shows no tool line.
