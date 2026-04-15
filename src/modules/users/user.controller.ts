// ─── User — Controller Layer ───────────────────────────────────────────────────
// Controllers are the bridge between HTTP and the service layer.
// Each method maps to one route and has three jobs:
//   1. Extract what it needs from req (params, body, query)
//   2. Call the service
//   3. Send the response
//
// Controllers do NOT contain business logic or database queries.
// They do NOT contain try/catch — Express 5 automatically forwards rejected
// async promises to the global error handler in errorHandler.ts.
//
// Interview talking point:
//   "Controllers are intentionally thin. If a controller method is longer than
//    ~10 lines I ask myself whether logic has leaked into the wrong layer."

import type { Request, Response } from 'express';
import { userService } from './user.service';
import type { CreateUserInput } from './user.schema';

export const userController = {
  // POST /api/users
  // req.body is already validated and typed by the validate() middleware.
  async create(req: Request, res: Response): Promise<void> {
    const data = req.body as CreateUserInput;
    const user = await userService.create(data);
    res.status(201).json(user);
  },

  // GET /api/users/:id
  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const user = await userService.findById(id);
    res.json(user);
  },
};
