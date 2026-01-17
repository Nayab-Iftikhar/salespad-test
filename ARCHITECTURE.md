SalesPad Prototype — Architecture

Overview

This document now mirrors the actual implementation in the `backend/` code. It describes the exact models, queue behavior, controllers, routing, and startup behaviour as implemented in code.

Core backend architecture (as implemented)

- Express app at `backend/src/app.js` exposes the REST endpoints and wires routes from `backend/src/routes/index.js`.
- MongoDB (Mongoose) stores Leads, Messages, and Events (models in `backend/src/models`).
- A lightweight in-memory queue is implemented in `backend/src/services/queueService.js`. Jobs are stored in a process-local array and Event documents are created/updated in MongoDB for durable audit and status tracking.
- The queue is started from `app.js` only when `process.env.NODE_ENV !== 'test'` (this prevents background intervals from keeping Jest open during tests).
- Controllers implement the flow and include automatic job enqueueing on lead creation.

Data structures (exact schema fields)

- Lead (`backend/src/models/Lead.js`)
  - fields: `name` (String), `email` (String), `phone` (String), `status` (String, default: `new`), timestamps

- Message (`backend/src/models/Message.js`)
  - fields: `leadId` (ObjectId), `direction` (String: `inbound`|`outbound`), `channel` (String, e.g., `email`), `content` (String), `status` (String: `queued`|`sent`|`received`), timestamps

- Event (`backend/src/models/Event.js`)
  - fields: `type` (String, e.g., `send_email`, `ai_reply`, `reply_received`, `lead_added`), `leadId` (ObjectId), `messageId` (ObjectId, optional), `meta` (Mixed, optional), `status` (String: `queued`|`running`|`success`|`retrying`|`failed`), `attempts` (Number, default 0), timestamps

Queue & retry logic (exact behavior)

- enqueue(type, leadId, handler, meta = {})
  - Creates an `Event` document with `status: 'queued'` and pushes a job object `{ handler, event, attempts: 0 }` onto an in-memory FIFO `queue` array.

- Processing loop
  - The queue is polled by `setInterval` at ~500ms (see `queueService.startQueue`).
  - When a job is popped, the implementation:
    1. Increments `job.attempts`.
    2. Updates the Event document to `status: 'running'` and saves `attempts`.
    3. Awaits the job handler (supports async handlers).
    4. On success: sets Event `status: 'success'` and persists attempts.
    5. On failure: if `attempts < MAX_RETRIES` (MAX_RETRIES = 3 in code) the Event becomes `retrying`, and the job is re-enqueued after a linear backoff `1000 * attempts` milliseconds; otherwise Event becomes `failed` and the error is logged.

Module/service breakdown (files)

- Controllers
  - `backend/src/controllers/leadController.js`
    - POST `/lead`: validates input, creates Lead, logs `lead_added` Event, and (important) automatically creates an initial outbound `Message` with `status: 'queued'` and enqueues a `send_email` job for it.
    - GET `/lead/:id`: returns `{ lead, messages, events }` where messages are from `Message` collection and events from `Event` collection.

  - `backend/src/controllers/messageController.js`
    - POST `/send`: creates an outbound `Message` (queued) and enqueues a `send_email` job. The job handler sets message `status` → `sent` when run.
    - POST `/reply`: simulates an inbound message, creates an inbound `Message` (status `received`), logs Event `reply_received`, and updates the lead `status` to `replied`.

  - `backend/src/controllers/aiController.js`
    - POST `/ai/reply`: uses a mock `generateAIReply()` to produce content, creates an outbound Message (`queued`) and enqueues an `ai_reply` job. The job handler marks the message `sent` and updates lead `status` to `ai_replied`.

- Routes
  - `backend/src/routes/index.js` wires the controllers:
    - `POST /lead` → `leadController.createLead`
    - `GET /lead/:id` → `leadController.getLead`
    - `POST /send` → `messageController.send`
    - `POST /reply` → `messageController.reply`
    - `POST /ai/reply` → `aiController.reply`

How the backend interacts with frontend (as implemented)

- Frontend can call the REST endpoints above. For the prototype the workflow is:
  1. Frontend POSTs `/lead` to create a lead. The backend immediately creates and enqueues a send `Message` as part of lead creation.
  2. The frontend can poll `GET /lead/:id` to receive a timeline: messages (with statuses) and events (job history and statuses).
  3. Webhooks/inbound replies are simulated via `POST /reply` which creates inbound messages and Events.

High-level handling of multiple channels (how implemented / next steps)

- Prototype approach: `Message.channel` is a string and the queue job handler (or adapters called by handler) decides how to send based on that field. The current implementation only uses `channel: 'email'` but is structured so channel adapters can be added.
- To scale channels in production:
  - Implement channel adapters (e.g., `adapters/email.js`, `adapters/whatsapp.js`) that expose a `send(message)` function.
  - Move the worker to a dedicated process and replace in-memory queue with a durable queue (Redis + Bull/BullMQ or SQS).

Startup / test behavior (important for demos and tests)

- `app.js` will call `startQueue()` when the app is loaded, but only when `NODE_ENV !== 'test'`. This keeps Jest tests deterministic and prevents background intervals from keeping the test runner alive.

How to observe queue activity (implementation-specific)

- Durable audit: query the `events` collection — events record lifecycle (`queued` → `running` → `success` / `retrying` / `failed`) and `attempts` count.
- Message status: `Message.status` transitions from `queued` to `sent` when the job handler succeeds.
- In-process queue: the queue is a process-local array in `queueService.js`. It's not exposed by default but can be inspected by adding a small debug accessor and a `/debug/queue` route (easy to add if desired).

Diagram (matches code flow)

<!-- Inline SVG diagram: embedded so the architecture image lives inside this Markdown file -->
<svg width="100%" height="420" viewBox="0 0 1200 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SalesPad architecture diagram">
  <style>
    .box { fill:#f5f7fb; stroke:#2b6cb0; stroke-width:2; rx:8; }
    .small { font: 14px/1.2 "Segoe UI", Roboto, Arial; fill:#0a2540; }
    .title { font: 16px/1.2 "Segoe UI", Roboto, Arial; font-weight:700; fill:#073b6b; }
    .arrow { stroke:#2b6cb0; stroke-width:2; fill:none; marker-end: url(#arrowhead); }
  </style>

  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#2b6cb0" />
    </marker>
  </defs>

  <!-- Client -->
  <rect x="40" y="40" width="200" height="70" class="box"/>
  <text x="140" y="80" text-anchor="middle" class="title">Frontend / Client</text>

  <!-- API -->
  <rect x="320" y="30" width="300" height="120" class="box"/>
  <text x="470" y="55" class="title" text-anchor="middle">Express API</text>
  <text x="470" y="80" class="small" text-anchor="middle">routes/index.js</text>
  <text x="470" y="100" class="small" text-anchor="middle">leadController, messageController, aiController</text>

  <!-- DB -->
  <rect x="660" y="30" width="220" height="120" class="box"/>
  <text x="770" y="60" class="title" text-anchor="middle">MongoDB</text>
  <text x="770" y="85" class="small" text-anchor="middle">Lead, Message, Event</text>

  <!-- Queue/Worker -->
  <rect x="320" y="200" width="560" height="140" class="box"/>
  <text x="600" y="230" class="title" text-anchor="middle">Worker / Queue</text>
  <text x="600" y="255" class="small" text-anchor="middle">queueService.js (in-memory FIFO)</text>
  <text x="600" y="275" class="small" text-anchor="middle">startQueue → processQueue (interval ~500ms)</text>

  <!-- Adapters / External -->
  <rect x="320" y="380" width="520" height="120" class="box"/>
  <text x="580" y="405" class="title" text-anchor="middle">External Systems / Adapters</text>
  <text x="580" y="430" class="small" text-anchor="middle">Email provider (mock), AI (mock), webhooks</text>

  <!-- Arrows -->
  <path d="M240 75 L320 75" class="arrow" />
  <path d="M620 90 L660 90" class="arrow" />
  <path d="M480 150 L480 200" class="arrow" />
  <path d="M480 340 L480 380" class="arrow" />
  <path d="M840 260 L840 380" class="arrow" />

  <!-- Labels on arrows -->
  <text x="300" y="65" class="small">POST /lead, /send, /reply, /ai/reply</text>
  <text x="720" y="80" class="small">persist Lead/Message/Event</text>
  <text x="520" y="220" class="small">enqueue Event (status: queued)</text>
  <text x="520" y="360" class="small">worker executes handler → updates Event</text>
  <text x="900" y="320" class="small">send via adapter (email/AI)</text>

  <!-- Inbound webhook arrow -->
  <path d="M900 460 L480 460 L480 320" class="arrow" />
  <text x="700" y="480" class="small">provider webhook → POST /reply</text>

  <!-- Footer note -->
  <text x="40" y="650" class="small">Note: For demos the queue runs in-process and Events are persisted to MongoDB to provide durable audit & job history. Replace with Redis/BullMQ for production.</text>
</svg>

