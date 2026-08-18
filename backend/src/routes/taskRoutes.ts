import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  taskStats,
  toggleTask,
  updateTask,
} from "../controllers/taskController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTaskSchema,
  taskIdSchema,
  taskQuerySchema,
  updateTaskSchema,
} from "../validators/taskSchemas.js";

export const taskRouter = Router();
taskRouter.use(requireAuth);

taskRouter.get("/", validate(taskQuerySchema), asyncHandler(listTasks));
taskRouter.get("/stats", asyncHandler(taskStats));
taskRouter.post("/", validate(createTaskSchema), asyncHandler(createTask));
taskRouter.get("/:id", validate(taskIdSchema), asyncHandler(getTask));
taskRouter.patch("/:id", validate(updateTaskSchema), asyncHandler(updateTask));
taskRouter.patch(
  "/:id/toggle",
  validate(taskIdSchema),
  asyncHandler(toggleTask)
);
taskRouter.delete("/:id", validate(taskIdSchema), asyncHandler(deleteTask));
