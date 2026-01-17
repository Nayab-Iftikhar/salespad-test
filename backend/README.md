Backend README — SalesPad Prototype

Overview

This backend is a small Express + Mongoose app demonstrating a lead/message flow with a durable Event audit trail and a simple in-memory job queue with retry and backoff logic.

Endpoints

- POST /lead
  - Body: { name, email?, phone? }
  - Behavior: stores lead (requires name + (email or phone)). Idempotent on email.
  - Response: 200 with lead object.

- POST /send
  - Body: { leadId, content? }
  - Behavior: creates outbound Message (queued) and enqueues a send job. Message status updates to `sent` when job runs.
  - Response: 200 with message object.

- POST /reply
  - Body: { leadId, content? }
  - Behavior: simulates inbound message from prospect, creates Message (inbound), logs Event `reply_received`, updates lead.status to `replied`.
  - Response: 200 with message object.

- POST /ai/reply
  - Body: { leadId, prompt? }
  - Behavior: generates a mock AI reply, creates outbound Message (queued), enqueues send job. On send job success lead.status becomes `ai_replied`.
  - Response: 200 with message object.

- GET /lead/:id
  - Behavior: returns lead, messages, and events (job history and statuses).

Running locally

1. Install dependencies

```bash
cd backend
npm install
```

2. Configure MongoDB

Set `MONGODB_URI` in your environment or ensure a local MongoDB is running. Tests use a preconfigured cloud URL in `src/tests/flow.test.js` — change that if you want a local DB.

3. Start server

```bash
npm run dev
```

Notes about tests

- Run `npm test` inside `backend/`. Tests exercise the full flow and expect the app to avoid starting the background queue when `NODE_ENV=test` to prevent Jest from hanging.

Extending to production

- Replace the in-memory queue with a persistent queue (Redis + BullMQ, RabbitMQ, or managed SQS).
- Move the worker into a separate process to allow horizontal scaling and to avoid web timeouts.
- Implement channel-specific adapters for Email, WhatsApp, LinkedIn, and Voice.

Contact

If you'd like me to add a small frontend demo or wire a real AI integration, tell me which provider and I will proceed.