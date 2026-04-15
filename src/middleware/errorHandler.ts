// ─── Error Handling Middleware ─────────────────────────────────────────────────
// Two things live here:
//
//  1. AppError — a typed error class that any layer can throw to signal an
//     HTTP error (404, 409, etc.) without knowing about Express.
//
//  2. errorHandler — a 4-argument Express error middleware that intercepts
//     every thrown/rejected error and formats a consistent JSON response.
//
// WHY a dedicated error class?
//   Services don't import Express. By throwing AppError (a plain class) instead
//   of calling res.status().json(), the service layer stays decoupled from HTTP.
//   The controller layer doesn't need try/catch — Express 5 auto-forwards
//   rejected async promises to this handler.
//
// WHY handle Prisma errors here?
//   Prisma throws known, typed errors for constraint violations and missing
//   records. Catching them centrally means every endpoint gets proper 404/409
//   responses without repeating Prisma error handling in each service.
//
// Interview talking point:
//   "I have a two-layer error strategy: AppError for intentional domain errors
//    (user not found, duplicate email), and a Prisma error guard for database
//    constraint violations. Anything else is a 500 and gets logged."

import type { Request, Response, NextFunction } from 'express';
import { Prisma } from '../generated/prisma';

// ── AppError ─────────────────────────────────────────────────────────────────
// Throw this anywhere in the codebase to trigger a specific HTTP error response.
// Example: throw new AppError(404, 'User not found.')
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── Global Error Handler ──────────────────────────────────────────────────────
// Express identifies this as an error handler because it has 4 parameters.
// It must be registered LAST in app.ts (after all routes).
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  // 1. Known application-level error (we threw it intentionally)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // 2. Prisma unique constraint violation (e.g. duplicate email)
  //    Code P2002 = "Unique constraint failed"
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === 'P2002'
  ) {
    const field = (err.meta?.['target'] as string[] | undefined)?.join(', ') ?? 'field';
    res.status(409).json({ error: `A record with that ${field} already exists.` });
    return;
  }

  // 3. Prisma "record not found" (e.g. update/delete on a non-existent row)
  //    Code P2025 = "Record to update/delete does not exist"
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === 'P2025'
  ) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }

  // 4. Anything unexpected → log it, return generic 500
  console.error('[Unhandled Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
}
