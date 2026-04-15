// ─── User — Service Layer ──────────────────────────────────────────────────────
// The service layer owns all business logic and database access.
// It knows nothing about HTTP (no req/res). This makes it independently
// testable and reusable from other contexts (e.g. a CLI script, a queue worker).
//
// RESPONSIBILITY SPLIT:
//   Controller → "what HTTP action is happening, what do I send back?"
//   Service    → "what does the business rule say should happen?"
//
// WHY throw AppError here and not in the controller?
//   The service is the one that knows a user doesn't exist. The controller
//   shouldn't need to check the return value for null and decide the status
//   code — that's business logic, not HTTP plumbing.
//
// Interview talking point:
//   "Services are pure business logic. They talk to the database via Prisma and
//    throw AppError for rule violations. Controllers are thin — they just map
//    HTTP in/out and delegate to the service."

import { prisma } from '../../lib/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateUserInput } from './user.schema';

export const userService = {
  // Create a new user. Prisma will throw a P2002 error (caught by the global
  // error handler) if the email already exists.
  async create(data: CreateUserInput) {
    return prisma.user.create({ data });
  },

  // Fetch a single user with their projects and assigned tasks.
  // Throws 404 if not found so the controller never receives null.
  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        projects: { orderBy: { createdAt: 'desc' } },
        tasks:    { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!user) {
      throw new AppError(404, `User with id "${id}" not found.`);
    }

    return user;
  },
};
