// ─── User — Routes ────────────────────────────────────────────────────────────
// Routes declare the URL shape and attach middleware + controller methods.
// This file is the "table of contents" for the users API surface.
//
// Middleware chain for POST /:
//   1. validate(createUserSchema) → reject invalid bodies with 400
//   2. userController.create      → call service, return 201
//
// This router is mounted at /api/users in app.ts, so:
//   POST /api/users      → create a user
//   GET  /api/users/:id  → get a user by ID

import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createUserSchema } from './user.schema';
import { userController } from './user.controller';

const router = Router();

router.post('/',    validate(createUserSchema), userController.create);
router.get('/:id',                              userController.getById);

export { router as userRouter };
