// ─── Server Entry Point ───────────────────────────────────────────────────────
// This is the first file Node executes. It:
//   1. Validates environment variables (via config/env import)
//   2. Starts the HTTP server
//   3. Registers graceful shutdown handlers so in-flight requests can finish
//      before the process exits (important in production/containers).
//
// Interview talking point:
//   "I handle SIGTERM and SIGINT for graceful shutdown — this is important in
//    containerised environments like Kubernetes where the orchestrator sends
//    SIGTERM before killing the pod. Closing the server first drains existing
//    connections, then we disconnect Prisma cleanly."

import './config/env'; // Side-effect import: validates env vars and calls dotenv/config
import { app } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

async function main() {
  const server = app.listen(env.PORT, () => {
    console.log(`[Server] Listening on http://localhost:${env.PORT}`);
    console.log(`[Server] Environment: ${env.NODE_ENV}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n[Server] ${signal} received — shutting down gracefully...`);

    server.close(async () => {
      console.log('[Server] HTTP server closed.');
      await prisma.$disconnect();
      console.log('[Prisma] Database connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT',  () => void shutdown('SIGINT'));
}

main().catch((err: unknown) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
