SalesPad Prototype — Deliverables

1) Architecture doc
- See `ARCHITECTURE.md` in the repo root. 

2) Mini Coding Task
- Backend endpoints implemented in `backend/src/controllers` and wired in `backend/src/routes`.
  - POST /lead → create lead
  - POST /send → enqueue outbound message
  - POST /reply → simulate prospect reply
  - POST /ai/reply → generate mock AI reply and enqueue
  - GET /lead/:id → show lead + messages + events

3) Loom explainer

Loom: https://www.loom.com/share/178433bb43ab4a358230964126dd6c92

4) daily report

Completed today
- Implemented in-memory queue with retry/backoff and persisted Event records.
- Consolidated controllers: lead creation, send, reply, AI reply generation.
- Added documentation (ARCHITECTURE.md, README) and tests are passing locally.
- Prepare Loom video describing architecture and demo flow.
- Optionally implement a Redis-backed job queue for durability.

Blockers / risks
- Current queue is in-memory — will not survive process restarts. Use a durable queue for production.
- AI & external channels are mocked; real integrations require API keys and rate-limit handling.
- If requested, add a Redis + Bull worker and a small frontend demo to trigger the endpoints.

How to run tests

```bash
cd backend
npm test
```

```bash
cd frontend
npm test
```