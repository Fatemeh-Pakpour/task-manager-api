// ─── Project — Controller Layer ───────────────────────────────────────────────
// Thin HTTP adapter: read from req, call service, write to res.
// No business logic, no error handling, no Prisma imports.

import type { Request, Response } from 'express';
import { projectService } from './project.service';
import type { CreateProjectInput, UpdateProjectInput } from './project.schema';

export const projectController = {
  // GET /api/projects
  async getAll(_req: Request, res: Response): Promise<void> {
    const projects = await projectService.findAll();
    res.json(projects);
  },

  // GET /api/projects/:id
  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const project = await projectService.findById(id);
    res.json(project);
  },

  // POST /api/projects
  async create(req: Request, res: Response): Promise<void> {
    const data = req.body as CreateProjectInput;
    const project = await projectService.create(data);
    res.status(201).json(project);
  },

  // PATCH /api/projects/:id
  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const data = req.body as UpdateProjectInput;
    const project = await projectService.update(id, data);
    res.json(project);
  },

  // DELETE /api/projects/:id
  async delete(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    await projectService.delete(id);
    res.status(204).send(); // 204 No Content — successful delete with no response body
  },
};
