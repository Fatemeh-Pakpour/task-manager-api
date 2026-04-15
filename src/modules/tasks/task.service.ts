// ─── Task — Service Layer ──────────────────────────────────────────────────────
// The most complex service in this API because Task has two foreign keys
// (projectId, assigneeId) that both need to be validated before insert/update.
//
// KEY PATTERNS demonstrated here:
//
//  1. Existence guards before writes
//     Before creating a task we verify the project and assignee exist, giving
//     clear 404 messages instead of cryptic FK constraint errors.
//
//  2. Filtering with Prisma's `where` clause
//     Undefined values in the `where` object are ignored by Prisma, so we can
//     conditionally filter without building a query string manually.
//     e.g. where: { status: undefined } ← Prisma treats this as "no filter"
//
//  3. Selective includes
//     We always `include` the project and assignee but only select the fields
//     the client actually needs — avoids over-fetching.
//
// Interview talking point:
//   "For the task list I accept optional query params (status, priority,
//    projectId, assigneeId). Prisma's where clause ignores undefined values, so
//    I can write one query that handles all filter combinations without any
//    if/else branching — the query is built declaratively."

import { prisma } from '../../lib/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateTaskInput, UpdateTaskInput, TaskQuery } from './task.schema';

// Reused include shape — keeps column projection consistent across queries
const taskInclude = {
  project:  { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, email: true } },
} as const;

export const taskService = {
  // List tasks with optional filters.
  // Prisma ignores `undefined` values in `where`, so each filter is applied
  // only when the query param was actually provided.
  async findAll(query: TaskQuery) {
    return prisma.task.findMany({
      where: {
        status:     query.status,
        priority:   query.priority,
        projectId:  query.projectId,
        assigneeId: query.assigneeId,
      },
      include:  taskInclude,
      orderBy:  { createdAt: 'desc' },
    });
  },

  async findById(id: string) {
    const task = await prisma.task.findUnique({
      where:   { id },
      include: taskInclude,
    });

    if (!task) {
      throw new AppError(404, `Task with id "${id}" not found.`);
    }

    return task;
  },

  async create(data: CreateTaskInput) {
    // Verify the target project exists
    const project = await prisma.project.findUnique({ where: { id: data.projectId } });
    if (!project) {
      throw new AppError(404, `Project with id "${data.projectId}" not found.`);
    }

    // Verify the assignee exists (if one was provided)
    if (data.assigneeId) {
      const assignee = await prisma.user.findUnique({ where: { id: data.assigneeId } });
      if (!assignee) {
        throw new AppError(404, `User with id "${data.assigneeId}" not found.`);
      }
    }

    return prisma.task.create({
      data,
      include: taskInclude,
    });
  },

  async update(id: string, data: UpdateTaskInput) {
    await this.findById(id); // Throws 404 if task doesn't exist

    // If the update changes the assignee, verify the new assignee exists
    if (data.assigneeId) {
      const assignee = await prisma.user.findUnique({ where: { id: data.assigneeId } });
      if (!assignee) {
        throw new AppError(404, `User with id "${data.assigneeId}" not found.`);
      }
    }

    return prisma.task.update({
      where:   { id },
      data,
      include: taskInclude,
    });
  },

  async delete(id: string) {
    await this.findById(id); // Throws 404 if task doesn't exist
    await prisma.task.delete({ where: { id } });
  },
};
