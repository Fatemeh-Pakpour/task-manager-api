// ─── Express Application Setup ────────────────────────────────────────────────
// app.ts wires together middleware and routes without starting the server.
// server.ts does the actual listen(). Keeping them separate makes the app
// importable in tests without binding a port.
//
// Interview talking point:
//   "I separate app setup from server startup so the Express app can be imported
//    in integration tests without side-effects."

import express from 'express';
import { userRouter } from './modules/users/user.routes';
import { projectRouter } from './modules/projects/project.routes';
import { taskRouter } from './modules/tasks/task.routes';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

// ── Built-in Middleware ───────────────────────────────────────────────────────
app.use(express.json()); // Parse JSON request bodies (Content-Type: application/json)

// ── Health Check ─────────────────────────────────────────────────────────────
// A lightweight endpoint that load balancers and k8s liveness probes can hit.
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Routes ────────────────────────────────────────────────────────────────
// All routes are prefixed with /api so we can version later (/api/v2/...).
app.use('/api/users', userRouter);
app.use('/api/projects', projectRouter);
app.use('/api/tasks', taskRouter);

// ── 404 Catch-all ────────────────────────────────────────────────────────────
// Hits any request that didn't match a route above.
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
// Must have exactly 4 parameters for Express to recognise it as an error handler.
// In Express 5, uncaught errors in async route handlers are forwarded here
// automatically — no try/catch boilerplate needed in controllers.
app.use(errorHandler);
