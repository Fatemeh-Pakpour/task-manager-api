// ─── Prisma Client Singleton ───────────────────────────────────────────────────
// We export a single shared PrismaClient instance for the whole application.
//
// WHY a singleton?
//   PrismaClient maintains a connection pool. Creating a new instance per
//   request would exhaust database connections quickly. One instance = one pool,
//   shared across all requests.
//
// WHY globalThis in development?
//   ts-node / nodemon hot-reloads modules on file change, which would create a
//   new PrismaClient on every reload and leak connections. Storing the instance
//   on globalThis survives hot-reloads because globalThis is not re-evaluated.
//
// Prisma v7 + Prisma Postgres (prisma+postgres:// URL):
//   The connection URL is NOT in the schema (Prisma v7 removed that).
//   It is passed as `accelerateUrl` here for the runtime client.
//   The Prisma CLI reads the same URL from prisma.config.ts.
//
// Interview talking point:
//   "I use the singleton pattern with a globalThis guard so that hot-reloading
//    in development doesn't create multiple connection pools."

import { env } from '../config/env';
import { PrismaClient } from '../generated/prisma';

type GlobalWithPrisma = typeof globalThis & { prisma?: PrismaClient };
const globalWithPrisma = globalThis as GlobalWithPrisma;

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    // Prisma v7: runtime connection URL is passed here, not in the schema.
    // For Prisma Postgres (prisma+postgres://) this is the accelerateUrl.
    accelerateUrl: env.DATABASE_URL,
    log: env.NODE_ENV === 'development'
      ? [{ level: 'query', emit: 'stdout' }, { level: 'error', emit: 'stdout' }]
      : [{ level: 'error', emit: 'stdout' }],
  } as ConstructorParameters<typeof PrismaClient>[0]);
}

export const prisma: PrismaClient =
  globalWithPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
  globalWithPrisma.prisma = prisma;
}
