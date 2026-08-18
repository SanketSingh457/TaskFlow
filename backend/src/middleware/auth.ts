import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { AppError } from "../utils/AppError.js";

export function requireAuth(
  request: Request,
  _response: Response,
  next: NextFunction
): void {
  const authorization = request.header("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  try {
    const payload = jwt.verify(
      authorization.slice(7),
      env.JWT_SECRET
    ) as JwtPayload;
    if (!payload.sub || typeof payload.sub !== "string") {
      throw new Error("Token subject missing");
    }
    (request as AuthenticatedRequest).userId = payload.sub;
    next();
  } catch {
    next(new AppError(401, "Your session is invalid or has expired"));
  }
}
