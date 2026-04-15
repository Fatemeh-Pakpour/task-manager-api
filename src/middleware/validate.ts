// ─── Validation Middleware Factory ────────────────────────────────────────────
// Returns an Express middleware that validates req.body against a Zod schema.
// If validation fails it sends a 400 with structured field-level errors.
// If validation passes it replaces req.body with the parsed (and coerced) data.
//
// WHY Zod for validation?
//   Zod schemas are TypeScript-first: the inferred type and the runtime
//   validation stay in sync automatically. You write the schema once and get
//   both the type AND the runtime check for free.
//
// WHY a factory function?
//   The same validate() function can wrap any route, with any schema, with no
//   duplication. Each call returns a fresh middleware closure bound to that
//   specific schema.
//
// WHY replace req.body with result.data?
//   Zod can coerce values (e.g. a date string → Date object) and strip unknown
//   fields. Assigning the parsed output ensures the controller and service
//   always receive clean, correctly-typed data — not raw strings.
//
// Interview talking point:
//   "Validation is a separate, reusable middleware layer. Controllers never do
//    manual type checks — by the time a request reaches a controller, the body
//    has already been validated and typed by Zod."

import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { z } from 'zod';

export function validate(schema: z.ZodTypeAny): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed.',
        // flatten() turns nested Zod errors into a { fieldErrors, formErrors }
        // object that is easy to display in a frontend form.
        details: result.error.flatten(),
      });
      return;
    }

    // Replace raw body with the validated + coerced data
    req.body = result.data as unknown;
    next();
  };
}
