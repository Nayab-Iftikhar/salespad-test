# SalesPad Prototype

This repository contains a small SalesPad prototype (MERN-style) focused on demonstrating lead capture, queued outbound messages, simulated prospect replies, AI-style reply generation, and event logging.

Structure
- backend/ — Express + Mongoose backend, in-memory job queue and event logging. Tests live in `backend/src/tests`.
- frontend/ — React frontend (create-react-app) with a small store and API wrappers.

What I added
- Documentation: `ARCHITECTURE.md`, `DELIVERABLES.md`, and `backend/README.md` describing the system, endpoints, and how to run and test locally.

Quick start (backend)

1. Install dependencies:

```bash
cd backend
npm install
```

2. Set up MongoDB connection (the tests currently use a cloud connection in tests, but for local dev set `MONGODB_URI`):

```bash
export MONGODB_URI="mongodb://localhost:27017/salespad"
```

3. Start server:

```bash
npm run dev
```

Run tests (backend):

```bash
npm test
```

Notes
- The backend contains a simple in-memory queue with retry/backoff and persisted `Event` records in MongoDB for audit and job history.
- The prototype intentionally mocks external systems (email sending and AI). Replace the mock functions in `backend/src/controllers/aiController.js` and the queue handler with real integrations as needed.
