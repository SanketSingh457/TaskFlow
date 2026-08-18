import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

export function validate(schema: ZodType): RequestHandler {
  return (request, response, next) => {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query,
    });

    if (!result.success) {
      next(new AppError(400, "Validation failed", result.error.flatten()));
      return;
    }

    const data = result.data as {
      body?: unknown;
      params?: unknown;
      query?: unknown;
    };
    if (data.body) request.body = data.body;
    if (data.params) request.params = data.params as typeof request.params;
    // Express 5 exposes request.query as a getter, so validated query values
    // belong in response locals instead of being assigned back to the request.
    if (data.query) response.locals.validatedQuery = data.query;
    next();
  };
}
