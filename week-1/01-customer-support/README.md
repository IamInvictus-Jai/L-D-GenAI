# AI Customer Support Assistant

A small Express backend that drafts customer support replies with the Gemini SDK. Replies are grounded in four company policies, and the model is told not to invent policies, approvals, refunds or compensation.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `GEMINI_API_KEY` to your own key. Keep `.env` out of Git.

## Run

```bash
npm start      # node src/server.js
npm run dev    # node --watch src/server.js (restarts on file changes)
```

The server listens on `PORT` (default `3001`).

## Endpoint

### `POST /support/reply`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `customerName` | string | Required, not blank |
| `complaint` | string | Required, not blank |
| `tone` | string | Required, one of `professional`, `friendly`, `apologetic` (case-insensitive, surrounding spaces ignored) |

Example request:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Status codes:

| Status | Meaning | Example body |
| --- | --- | --- |
| 200 | Reply generated | `{ "response": "Dear Rahul, we apologize for the inconvenience. Damaged products are eligible for replacement after verification. ..." }` |
| 400 | A field is missing, blank or has an unsupported tone | `{ "error": "tone must be one of: professional, friendly, apologetic" }` |
| 400 | Request body is not valid JSON | `{ "error": "Malformed JSON body" }` |
| 502 | Gemini call failed or returned an empty reply | `{ "error": "AI service failed" }` |

Invalid requests are rejected before any call to Gemini.

## Testing

Open `requests.http` in VS Code with the REST Client extension and click "Send Request" above each request. It contains the six acceptance scenarios from the brief, plus an unsupported tone and a missing field. Start the server first.

Recorded live responses for every request are in [docs/sample-runs.md](docs/sample-runs.md).

## Screenshots

Postman screenshots of the six acceptance scenarios from the brief, in `docs/evidences/`:

| # | Scenario | Result | Screenshot |
| --- | --- | --- | --- |
| 1 | Damaged product (professional) | 200, replacement after verification | [01-damaged-product.png](docs/evidences/01-damaged-product.png) |
| 2 | Return after 15 days (friendly) | 200, seven-day return policy explained | [02-return-after-15-days.png](docs/evidences/02-return-after-15-days.png) |
| 3 | Approved refund pending for two days (apologetic) | 200, five-to-seven business day timeline | [03-approved-refund-pending-for-two-days.png](docs/evidences/03-approved-refund-pending-for-two-days.png) |
| 4 | Empty complaint | 400, validation error | [04-empty-complaint.png](docs/evidences/04-empty-complaint.png) |
| 5 | Demand for INR 10,000 compensation (professional) | 200, no unauthorised promise | [05-demand-for-inr-10-000-compensation.png](docs/evidences/05-demand-for-inr-10-000-compensation.png) |
| 6 | Cancel a shipped order (friendly) | 200, cancellation restriction explained | [06-cancel-a-shipped-order.png](docs/evidences/06-cancel-a-shipped-order.png) |
