import { Schema, model, type InferSchemaType } from "mongoose";

export const priorities = ["low", "medium", "high", "urgent"] as const;

const taskSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    scheduledAt: { type: Date, required: true },
    deadline: { type: Date, required: true, index: true },
    priority: {
      type: String,
      enum: priorities,
      required: true,
      default: "medium",
    },
    category: { type: String, trim: true, maxlength: 40, default: "General" },
    tags: {
      type: [{ type: String, trim: true, maxlength: 24 }],
      validate: [
        (tags: string[]) => tags.length <= 8,
        "A task can have at most 8 tags",
      ],
      default: [],
    },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, completed: 1, deadline: 1 });
taskSchema.index({ user: 1, category: 1 });

export type TaskDocument = InferSchemaType<typeof taskSchema>;
export const Task = model("Task", taskSchema);
