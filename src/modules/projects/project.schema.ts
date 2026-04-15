// ─── Project — Zod Validation Schemas ─────────────────────────────────────────
// Two schemas: one for create (all required fields), one for update (all optional).
//
// The update schema uses .partial() which makes every field optional, meaning
// clients can PATCH only the fields they want to change (standard PATCH semantics).
//
// Interview talking point:
//   "PATCH vs PUT: PUT replaces the whole resource, PATCH updates only the
//    provided fields. I use .partial() on the update schema to enforce this
//    naturally — any field not sent is simply left unchanged."

import { z } from 'zod';

export const createProjectSchema = z.object({
  name:        z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  ownerId:     z.string().min(1, 'Owner ID is required'),
});

// .partial() makes every key optional — perfect for PATCH semantics.
export const updateProjectSchema = z.object({
  name:        z.string().min(1).max(100),
  description: z.string().max(500),
}).partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
