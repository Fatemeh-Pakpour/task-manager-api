// ─── User — Zod Validation Schemas ────────────────────────────────────────────
// Zod schemas define the shape and rules for incoming request bodies.
// z.infer<> extracts the TypeScript type from the schema automatically,
// so the type and the runtime validation are always in sync.
//
// Interview talking point:
//   "I keep schemas co-located with the module they belong to. The schema is
//    the contract between HTTP and the service — it's the first line of defence
//    against bad input."

import { z } from 'zod';

export const createUserSchema = z.object({
  name:  z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Must be a valid email address'),
});

// TypeScript type derived from the schema — used to type service function params
export type CreateUserInput = z.infer<typeof createUserSchema>;
