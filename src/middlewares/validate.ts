import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

import { badRequest } from '../utils/errors';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join('; ');
      return next(badRequest(message));
    }

    // Express v5 делает req.query/params read-only, поэтому кладём в res.locals
    const data = result.data as {
      body?: unknown;
      params?: unknown;
      query?: unknown;
    };
    res.locals.validated = data;
    req.body = data.body ?? req.body;

    return next();
  };
}
