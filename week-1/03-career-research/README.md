# AI Career Research Assistant

A small Express backend that researches current job requirements for a target role and turns them into a gap analysis and learning roadmap. A LangChain agent (`createAgent`) uses Tavily Search for live web results and Gemini to interpret them. Market claims are meant to come from search, and the agent is told not to invent vacancies, statistics or links.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set your own `GEMINI_API_KEY` and `TAVILY_API_KEY`. Keep `.env` out of Git. The server refuses to start if a key or `GEMINI_MODEL` is missing.

The brief names `@langchain/google`; its `ChatGoogle` class is used here (it works with `createAgent`). The class examples use `@langchain/google-genai` instead, which would also work.

## Run

```bash
npm start      # node src/server.js
npm run dev    # node --watch src/server.js (restarts on file changes)
```

The server listens on `PORT` (default `3003`).

## Endpoint

### `POST /career/analyze`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `targetRole` | string | Required, not blank |
| `currentSkills` | string[] | Required array of non-blank strings. An empty array is allowed and means a beginner |
| `experienceLevel` | string | Required, not blank |
| `location` | string | Required, not blank |
| `weeksAvailable` | integer | Optional, 1 to 52, default 4. The roadmap uses this many weeks |

Example request:

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Status codes:

| Status | Meaning | Example body |
| --- | --- | --- |
| 200 | Analysis generated | `{ "response": "1) Current market requirements (from search) ..." }` |
| 400 | A field is missing, blank or has the wrong type | `{ "error": "targetRole must be a non-empty string" }` |
| 400 | Request body is not valid JSON | `{ "error": "Malformed JSON body" }` |
| 502 | Agent or search call failed, or the final answer was empty | `{ "error": "AI service failed" }` |

Invalid requests are rejected before any model call. The response contains only the final agent text, never tool messages. It has six sections: market requirements, existing strengths, skill gaps, week-by-week roadmap, project recommendations and sources.

## Checking that search really ran

After each request the server prints one line per search the agent executed, for example:

```
[tool] tavily_search {"query":"Backend Developer Fresher India job requirements"}
```

It is followed by a `[tool result]` line listing the URLs the search returned, so every URL cited in the answer can be checked against it:

```
[tool result] tavily_search returned 5 URLs: https://... https://...
```

If the model answers without searching, the server logs `Warning: agent answered without calling the search tool`. The answer is still returned, and the system prompt requires it to say that no search evidence was used. Failures log only the error message.

## Testing

Open `requests.http` in VS Code with the REST Client extension and click "Send Request" above each request. It has eight requests: frontend, backend, AI Engineer with no skills, a different location, `weeksAvailable: 6`, and three invalid inputs. Start the server first and watch the terminal for the `[tool]` lines.

Recorded live responses for every request, with the server's tool log, are in [docs/sample-runs.md](docs/sample-runs.md).

## Limitations

Results come from a small live search sample (up to five results per search), not the whole job market. Open the cited links to confirm they support the claims.

## Screenshots

Postman screenshots of the acceptance scenarios from the brief, in `docs/evidences/`:

| # | Scenario | Result | Screenshot |
| --- | --- | --- | --- |
| 01 | Frontend role, React skills | 200, frontend-specific roadmap | [01-frontend-role-react-skills.png](docs/evidences/01-frontend-role-react-skills.png) |
| 02 | Backend role, Node.js skills | 200, backend-specific roadmap | [02-backend-role-node-js-skills.png](docs/evidences/02-backend-role-node-js-skills.png) |
| 03 | AI Engineer, no skills | 200, beginner-friendly plan | [03-ai-engineer-no-skills.png](docs/evidences/03-ai-engineer-no-skills.png) |
| 04 | Different location (Germany) | 200, Germany-specific requirements | [04-different-location.png](docs/evidences/04-different-location.png) |
| 06 | Missing target role | 400, validation error | [06-missing-targetrole.png](docs/evidences/06-missing-targetrole.png) |

Tool execution: [07-tavily-tool-execution.png](docs/evidences/07-tavily-tool-execution.png) shows the server terminal with one `[tool] tavily_search` line per request and the URLs each search returned.

The search-failure scenario (Tavily key deliberately invalid, answer discloses that search was unavailable) is recorded in [docs/sample-runs.md](docs/sample-runs.md).
