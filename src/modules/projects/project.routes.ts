// ─── Project — Routes ─────────────────────────────────────────────────────────
// Mounted at /api/projects in app.ts.
//
//   GET    /api/projects       → list all projects
//   POST   /api/projects       → create a project (validated)
//   GET    /api/projects/:id   → get a project with its tasks
//   PATCH  /api/projects/:id   → partial update (validated)
//   DELETE /api/projects/:id   → delete project + its tasks (cascade)

import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createProjectSchema, updateProjectSchema } from './project.schema';
import { projectController } from './project.controller';

const router = Router();

router.get('/',     projectController.getAll);
router.post('/',    validate(createProjectSchema), projectController.create);
router.get('/:id',  projectController.getById);
router.patch('/:id', validate(updateProjectSchema), projectController.update);
router.delete('/:id', projectController.delete);

export { router as projectRouter };
