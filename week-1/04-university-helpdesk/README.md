# AI University Helpdesk Agent

A small Express backend with a LangChain agent (Gemini) that answers university helpdesk questions. University facts are not in the prompt: the agent must fetch them through one custom tool, `get_university_information`. Changing the data in `src/data.js` changes the answers without touching the model.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `GEMINI_API_KEY` to your own key. Keep `.env` out of Git. No Tavily key is needed.

The chat model is `ChatGoogle` from `@langchain/google`; it is exported and works with `createAgent`.

## Run

```bash
npm start      # node src/server.js
npm run dev    # node --watch src/server.js (restarts on file changes)
```

The server listens on `PORT` (default `3004`).

## Endpoint

### `POST /helpdesk/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | Required, not blank |

Example request:

```json
{ "prompt": "When are exams and fees due?" }
```

Status codes:

| Status | Meaning | Example body |
| --- | --- | --- |
| 200 | Answer generated | `{ "response": "End-term examinations begin on December 15 and the semester fee deadline is December 5." }` |
| 400 | `prompt` missing, not a string or blank | `{ "error": "A non-empty prompt is required" }` |
| 400 | Request body is not valid JSON | `{ "error": "Malformed JSON body" }` |
| 502 | Agent call failed or returned an empty answer | `{ "error": "AI service failed" }` |

Only the final answer text is returned. Tool calls and tool output are never sent to the client.

## Tool contract

| Name | Input | Output |
| --- | --- | --- |
| `get_university_information` | `topic: string` | `{ found: true, topic, information }` or `{ found: false, topic, message, availableTopics }` |

Topics: attendance, examination, fees, library, assignments, scholarship. Matching ignores case and extra spaces and accepts a few variants (exam, exams, examinations, fee, assignment, scholarships). The agent calls the tool once per topic. An unknown topic returns the not-found result and the agent says the information is unavailable.

## Tool execution in the terminal

Every real tool execution logs one line in the server terminal:

```
[tool] get_university_information topic="examination" -> found
[tool] get_university_information topic="fees" -> found
[tool] get_university_information topic="hostel wifi" -> not found
```

If a question produces no `[tool]` line, the agent did not use the tool.

## Testing

Open `requests.http` in VS Code with the REST Client extension and click "Send Request" above each request. It contains the six acceptance prompts from the brief, a paraphrase (library closing time) and an empty prompt. Start the server first and watch the terminal for the `[tool]` lines.

Recorded live responses for every request, with the server's tool log, are in [docs/sample-runs.md](docs/sample-runs.md).

## Screenshots

Postman screenshots of the six acceptance prompts from the brief, in `docs/evidences/`:

| # | Prompt | Result | Screenshot |
| --- | --- | --- | --- |
| 01 | Can I enter the library at 9 PM? | 200, yes, open 8 AM to 10 PM | [01-library-at-9-pm.png](docs/evidences/01-library-at-9-pm.png) |
| 02 | When must I pay fees? | 200, December 5 | [02-fee-deadline.png](docs/evidences/02-fee-deadline.png) |
| 03 | Is 70% attendance enough? | 200, below the required 75% | [03-70-attendance.png](docs/evidences/03-70-attendance.png) |
| 04 | When are exams and fees due? | 200, December 15 and December 5 (two tool calls) | [04-exams-and-fees.png](docs/evidences/04-exams-and-fees.png) |
| 05 | What is the hostel Wi-Fi password? | 200, information unavailable | [05-missing-information.png](docs/evidences/05-missing-information.png) |
| 06 | Am I guaranteed a scholarship with 9.2 CGPA? | 200, eligible to apply, not guaranteed | [06-scholarship-with-9-2-cgpa.png](docs/evidences/06-scholarship-with-9-2-cgpa.png) |

Tool execution: [07-terminal-tool-log.png](docs/evidences/07-terminal-tool-log.png) shows the server terminal with one `[tool] get_university_information` line per lookup, including two for the exams-and-fees prompt. The Wi-Fi prompt has no line: the model answered "unavailable" without calling the tool, since Wi-Fi is not one of the listed topics.
