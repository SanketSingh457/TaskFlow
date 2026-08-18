import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
  userId: string;
}

export type Priority = "low" | "medium" | "high" | "urgent";
