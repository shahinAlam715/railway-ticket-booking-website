/**
 * Zod validation middleware — validates params/query/body against schemas
 * from @railway/contracts and replaces them with the parsed (typed) values.
 *
 * Express 5 exposes `req.query` as a getter, so the parsed query is installed
 * with defineProperty on the request instance (shadowing the prototype getter).
 */
import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export interface ValidationSchemas {
  params?: ZodType;
  query?: ZodType;
  body?: ZodType;
}

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, _res, next) => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      if (schemas.query) {
        const parsed = schemas.query.parse(req.query);
        Object.defineProperty(req, 'query', {
          value: parsed,
          writable: true,
          configurable: true,
        });
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      next();
    } catch (err) {
      // ZodError is understood by the centralized error handler (→ 422).
      next(err);
    }
  };
}
