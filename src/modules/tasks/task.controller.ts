// ─── Task — Controller Layer ───────────────────────────────────────────────────
// Thin HTTP layer. The only extra logic here vs. other controllers is that
// `getAll` parses and validates query string parameters (not the body) using
// Zod's safeParse directly, since the validate() middleware only covers req.body.

import type { Request, Response } from 'express';
import { taskService } from './task.service';
import { taskQuerySchema } from './task.schema';
import type { CreateTaskInput, UpdateTaskInput } from './task.schema';
import { AppError } from '../../middleware/errorHandler';

export const taskController = {
  // GET /api/tasks?status=TODO&priority=HIGH&projectId=...
  async getAll(req: Request, res: Response): Promise<void> {
    // validate() middleware handles req.body; for query strings we parse manually.
    const result = taskQuerySchema.safeParse(req.query);
    if (!result.success) {
      throw new AppError(400, 'Invalid query parameters.');
    }
    const tasks = await taskService.findAll(result.data);
    res.json(tasks);
  },

  // GET /api/tasks/:id
  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const task = await taskService.findById(id);
    res.json(task);
  },

  // POST /api/tasks
  async create(req: Request, res: Response): Promise<void> {
    const data = req.body as CreateTaskInput;
    const task = await taskService.create(data);
    res.status(201).json(task);
  },

  // PATCH /api/tasks/:id
  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const data = req.body as UpdateTaskInput;
    const task = await taskService.update(id, data);
    res.json(task);
  },

  // DELETE /api/tasks/:id
  async delete(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    await taskService.delete(id);
    res.status(204).send();
  },
};
