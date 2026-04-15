// ─── Task — Zod Validation Schemas ────────────────────────────────────────────
// Three schemas:
//   createTaskSchema — full payload for creating a task
//   updateTaskSchema — partial payload for PATCH (all fields optional)
//   taskQuerySchema  — query string parameters for filtering the task list
//
// New patterns shown here:
//   z.enum()           → validates that a string is one of a fixed set of values
//   z.coerce.date()    → converts "2024-06-01" (a string) to a Date object
//   .nullable()        → allows null in addition to the base type
//   .refine()          → custom cross-field validation rule
//
// Interview talking point:
//   "z.coerce.date() is important for HTTP APIs because everything in a JSON
//    body or query string arrives as a string. Zod coercion converts it to the
//    right type transparently so the service receives a proper Date object."

import { z } from 'zod';

// Mirror the Prisma enums — keeps Zod and Prisma in sync without importing
// generated code into the schema layer.
const TaskStatusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE']);
const PriorityEnum   = z.enum(['LOW', 'MEDIUM', 'HIGH']);

export const createTaskSchema = z.object({
  title:       z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  status:      TaskStatusEnum.optional(),            // defaults to TODO in DB
  priority:    PriorityEnum.optional(),              // defaults to MEDIUM in DB
  dueDate:     z.coerce.date().optional(),           // "2024-12-01" → Date
  projectId:   z.string().min(1, 'Project ID is required'),
  assigneeId:  z.string().optional(),
});

// All fields optional for PATCH.
// .refine() adds a cross-field rule: at least one field must be provided,
// otherwise a PATCH body of {} would silently do nothing.
export const updateTaskSchema = z.object({
  title:       z.string().min(1).max(200),
  description: z.string().max(1000),
  status:      TaskStatusEnum,
  priority:    PriorityEnum,
  dueDate:     z.coerce.date().nullable(),   // null = clear the due date
  assigneeId:  z.string().nullable(),        // null = unassign
}).partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for an update.' }
);

// Query-string filters — all optional
export const taskQuerySchema = z.object({
  status:     TaskStatusEnum.optional(),
  priority:   PriorityEnum.optional(),
  projectId:  z.string().optional(),
  assigneeId: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQuery       = z.infer<typeof taskQuerySchema>;
