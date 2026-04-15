// ─── Task — Routes ────────────────────────────────────────────────────────────
// Mounted at /api/tasks in app.ts.
//
//   GET    /api/tasks           → list tasks (filterable via query params)
//   POST   /api/tasks           → create a task (validated)
//   GET    /api/tasks/:id       → get a task by ID
//   PATCH  /api/tasks/:id       → partial update (validated)
//   DELETE /api/tasks/:id       → delete a task

import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createTaskSchema, updateTaskSchema } from './task.schema';
import { taskController } from './task.controller';

const router = Router();

router.get('/',      taskController.getAll);
router.post('/',     validate(createTaskSchema), taskController.create);
router.get('/:id',   taskController.getById);
router.patch('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.delete);

export { router as taskRouter };
