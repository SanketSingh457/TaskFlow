import { z } from "zod";
import { priorities } from "../models/Task.js";

const taskFields = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  description: z.string().trim().max(1000).default(""),
  scheduledAt: z.string().datetime({ offset: true }),
  deadline: z.string().datetime({ offset: true }),
  priority: z.enum(priorities).default("medium"),
  category: z.string().trim().min(1).max(40).default("General"),
  tags: z.array(z.string().trim().min(1).max(24)).max(8).default([]),
  completed: z.boolean().optional(),
});

const validDateOrder = (value: { scheduledAt?: string; deadline?: string }) =>
  !value.scheduledAt ||
  !value.deadline ||
  new Date(value.deadline).getTime() >= new Date(value.scheduledAt).getTime();

export const createTaskSchema = z.object({
  body: taskFields.refine(validDateOrder, {
    message: "Deadline cannot be earlier than the scheduled time",
    path: ["deadline"],
  }),
});

export const updateTaskSchema = z.object({
  body: taskFields.partial().refine(validDateOrder, {
    message: "Deadline cannot be earlier than the scheduled time",
    path: ["deadline"],
  }),
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid task id"),
  }),
});

export const taskIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid task id"),
  }),
});

export const taskQuerySchema = z.object({
  query: z.object({
    status: z.enum(["all", "pending", "completed"]).default("all"),
    priority: z.enum(["all", ...priorities]).default("all"),
    category: z.string().trim().max(40).optional(),
    search: z.string().trim().max(100).optional(),
    sortBy: z
      .enum(["smart", "deadline", "scheduledAt", "priority", "createdAt"])
      .default("smart"),
    order: z.enum(["asc", "desc"]).default("asc"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});
