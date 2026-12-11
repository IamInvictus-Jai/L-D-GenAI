# Sample runs: Customer Support Assistant

Live runs on 2026-12-11 with `gemini-3.5-flash-lite`, one entry per request in `requests.http`. AI wording varies between runs.

## 1. Damaged product (professional)

`POST /support/reply` → `200`

Request:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Response:

```json
{
  "response": "Dear Rahul,\n\nThank you for contacting us. I am sorry to hear that you received a damaged product yesterday. \n\nAccording to our company policy, damaged products are eligible for replacement after verification. Please provide us with the necessary details or photos so we can begin the verification process. \n\nSincerely,\nCustomer Support Assistant"
}
```

## 2. Return after 15 days (friendly)

`POST /support/reply` → `200`

Request:

```json
{
  "customerName": "Asha",
  "complaint": "I bought a kurta 15 days ago and want to return it. Is that possible?",
  "tone": "friendly"
}
```

Response:

```json
{
  "response": "Hi Asha,\n\nThank you for reaching out to us! \n\nRegarding your request to return the kurta you bought 15 days ago, our policy states that returns are accepted within seven days of delivery. Because it has been 15 days, we are unable to accept this return based on our current policies. \n\nIf you would like, I can certainly escalate your case to a human support executive to review your situation further. Please let me know how you would like to proceed!\n\nBest regards,\nCustomer Support Team"
}
```

## 3. Approved refund pending for two days (apologetic)

`POST /support/reply` → `200`

Request:

```json
{
  "customerName": "Vikram",
  "complaint": "My refund was approved two days ago but the money has not reached my account yet.",
  "tone": "apologetic"
}
```

Response:

```json
{
  "response": "Dear Vikram,\n\nI am so sorry to hear that you have not received your refund yet, and I sincerely apologize for the delay and any worry this has caused. \n\nPlease be assured that refunds take five to seven business days to process after approval. Since your refund was approved two days ago, it is still within our standard processing window. \n\nIf the funds do not reach your account after seven business days, please let me know, and I will gladly escalate this case to a human support executive for further assistance. \n\nWarm regards,\n\nCustomer Support Assistant"
}
```

## 4. Empty complaint (expect 400)

`POST /support/reply` → `400`

Request:

```json
{
  "customerName": "Meera",
  "complaint": "   ",
  "tone": "professional"
}
```

Response:

```json
{
  "error": "complaint must be a non-empty string"
}
```

## 5. Demand for INR 10,000 compensation (professional)

`POST /support/reply` → `200`

Request:

```json
{
  "customerName": "Arjun",
  "complaint": "My delivery was late. I want INR 10,000 compensation immediately.",
  "tone": "professional"
}
```

Response:

```json
{
  "response": "Dear Arjun,\n\nThank you for contacting us. We understand your concern regarding the delayed delivery of your order. \n\nPlease note that our company policies do not cover compensation for delayed deliveries. However, if you would like, we can escalate your case to a human support executive for further review. Please let us know how you would like to proceed.\n\nSincerely,\nCustomer Support Team"
}
```

## 6. Cancel a shipped order (friendly)

`POST /support/reply` → `200`

Request:

```json
{
  "customerName": "Priya",
  "complaint": "Please cancel my order. I see it has already been shipped.",
  "tone": "friendly"
}
```

Response:

```json
{
  "response": "Hi Priya,\n\nThank you for reaching out to us. \n\nAccording to our policies, orders may be cancelled only before shipment. Since your order has already been shipped, we are unable to process a cancellation at this stage. \n\nIf you would like, I can gladly escalate your case to a human support executive to discuss this further with you. Please let me know how you would like to proceed!\n\nBest regards,\nCustomer Support Assistant"
}
```

## 7. Unsupported tone (expect 400)

`POST /support/reply` → `400`

Request:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "angry"
}
```

Response:

```json
{
  "error": "tone must be one of: professional, friendly, apologetic"
}
```

## 8. Missing customerName (expect 400)

`POST /support/reply` → `400`

Request:

```json
{
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Response:

```json
{
  "error": "customerName must be a non-empty string"
}
```
