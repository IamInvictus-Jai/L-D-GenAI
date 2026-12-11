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
