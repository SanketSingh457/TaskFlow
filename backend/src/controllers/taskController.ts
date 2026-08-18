import type { Request, Response } from "express";
import { Task } from "../models/Task.js";
import type { AuthenticatedRequest, Priority } from "../types/auth.js";
import { AppError } from "../utils/AppError.js";
import { calculateSmartScore } from "../utils/taskRanking.js";

const prioritySort: Record<Priority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeTask(task: any, now = new Date()) {
  return {
    id: String(task._id),
    title: task.title,
    description: task.description,
    scheduledAt: new Date(task.scheduledAt).toISOString(),
    deadline: new Date(task.deadline).toISOString(),
    priority: task.priority,
    category: task.category,
    tags: task.tags,
    completed: task.completed,
    completedAt: task.completedAt
      ? new Date(task.completedAt).toISOString()
      : null,
    createdAt: new Date(task.createdAt).toISOString(),
    updatedAt: new Date(task.updatedAt).toISOString(),
    smartScore: calculateSmartScore(task, now),
  };
}

export async function listTasks(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const { status, priority, category, search, sortBy, order, page, limit } =
    response.locals.validatedQuery as any;
  const filter: Record<string, unknown> = { user: userId };

  if (status === "pending") filter.completed = false;
  if (status === "completed") filter.completed = true;
  if (priority !== "all") filter.priority = priority;
  if (category) filter.category = category;
  if (search) {
    const term = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: term }, { description: term }, { tags: term }];
  }

  const rawTasks = await Task.find(filter).lean();
  const now = new Date();
  let tasks = rawTasks.map((task) => serializeTask(task, now));
  const direction = order === "desc" ? -1 : 1;

  tasks.sort((a, b) => {
    if (sortBy === "smart") return b.smartScore - a.smartScore;
    if (sortBy === "priority") {
      return (
        (prioritySort[a.priority as Priority] -
          prioritySort[b.priority as Priority]) *
        direction
      );
    }
    const left = new Date(
      a[sortBy as "deadline" | "scheduledAt" | "createdAt"]
    ).getTime();
    const right = new Date(
      b[sortBy as "deadline" | "scheduledAt" | "createdAt"]
    ).getTime();
    return (left - right) * direction;
  });

  const total = tasks.length;
  const start = (page - 1) * limit;
  tasks = tasks.slice(start, start + limit);

  response.json({
    success: true,
    data: {
      tasks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
}

export async function getTask(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const task = await Task.findOne({
    _id: request.params.id,
    user: userId,
  }).lean();
  if (!task) throw new AppError(404, "Task not found");
  response.json({ success: true, data: { task: serializeTask(task) } });
}

export async function createTask(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const task = await Task.create({ ...request.body, user: userId });
  response
    .status(201)
    .json({ success: true, data: { task: serializeTask(task.toObject()) } });
}

export async function updateTask(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const existing = await Task.findOne({ _id: request.params.id, user: userId });
  if (!existing) throw new AppError(404, "Task not found");

  const nextScheduledAt = request.body.scheduledAt ?? existing.scheduledAt;
  const nextDeadline = request.body.deadline ?? existing.deadline;
  if (new Date(nextDeadline).getTime() < new Date(nextScheduledAt).getTime()) {
    throw new AppError(
      400,
      "Deadline cannot be earlier than the scheduled time"
    );
  }

  Object.assign(existing, request.body);
  if (typeof request.body.completed === "boolean") {
    existing.completedAt = request.body.completed ? new Date() : null;
  }
  await existing.save();
  response.json({
    success: true,
    data: { task: serializeTask(existing.toObject()) },
  });
}

export async function toggleTask(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const task = await Task.findOne({ _id: request.params.id, user: userId });
  if (!task) throw new AppError(404, "Task not found");
  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date() : null;
  await task.save();
  response.json({
    success: true,
    data: { task: serializeTask(task.toObject()) },
  });
}

export async function deleteTask(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const task = await Task.findOneAndDelete({
    _id: request.params.id,
    user: userId,
  });
  if (!task) throw new AppError(404, "Task not found");
  response.status(204).send();
}

export async function taskStats(
  request: Request,
  response: Response
): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const tasks = await Task.find({ user: userId })
    .select("completed deadline category")
    .lean();
  const now = Date.now();
  const categories = [...new Set(tasks.map((task) => task.category))].sort();
  response.json({
    success: true,
    data: {
      stats: {
        total: tasks.length,
        completed: tasks.filter((task) => task.completed).length,
        pending: tasks.filter((task) => !task.completed).length,
        overdue: tasks.filter(
          (task) => !task.completed && new Date(task.deadline).getTime() < now
        ).length,
        categories,
      },
    },
  });
}
