// ─── Project — Service Layer ───────────────────────────────────────────────────
// Handles all project business logic:
//   - Listing projects (with owner info via a JOIN using Prisma's `include`)
//   - Fetching a single project with its tasks
//   - Creating, updating, and deleting projects
//
// Notice how `findById` is reused inside `update` and `delete` to avoid
// repeating the "does this exist?" check — DRY principle in services.
//
// PRISMA include vs select:
//   include: { owner: true }            → returns ALL owner fields
//   include: { owner: { select: {...} } } → returns only the specified fields
// We always select only what we need to avoid leaking sensitive data (e.g. a
// password hash if the User model had one).
//
// Interview talking point:
//   "Prisma's `include` is equivalent to a SQL JOIN. I use `select` inside it
//    to project only the columns I need — like SELECT u.id, u.name FROM users u
//    instead of SELECT u.* — which also reduces the payload size."

import { prisma } from '../../lib/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateProjectInput, UpdateProjectInput } from './project.schema';

// Shared include shape so it doesn't get duplicated across every query
const projectInclude = {
  owner: { select: { id: true, name: true, email: true } },
  tasks: { orderBy: { createdAt: 'desc' as const } },
} as const;

export const projectService = {
  async findAll() {
    return prisma.project.findMany({
      include: { owner: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: string) {
    const project = await prisma.project.findUnique({
      where: { id },
      include: projectInclude,
    });

    if (!project) {
      throw new AppError(404, `Project with id "${id}" not found.`);
    }

    return project;
  },

  async create(data: CreateProjectInput) {
    // Guard: make sure the owner actually exists before creating the project.
    // This gives a clear 404 instead of a cryptic FK constraint error from Postgres.
    const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
    if (!owner) {
      throw new AppError(404, `User with id "${data.ownerId}" not found.`);
    }

    return prisma.project.create({
      data,
      include: projectInclude,
    });
  },

  async update(id: string, data: UpdateProjectInput) {
    await this.findById(id); // Reuse: throws 404 if project doesn't exist

    return prisma.project.update({
      where:   { id },
      data,
      include: projectInclude,
    });
  },

  async delete(id: string) {
    await this.findById(id); // Reuse: throws 404 if project doesn't exist

    // Tasks are deleted automatically via `onDelete: Cascade` in the schema
    await prisma.project.delete({ where: { id } });
  },
};
