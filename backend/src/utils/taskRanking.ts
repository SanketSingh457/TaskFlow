import type { Priority } from "../types/auth.js";

interface RankableTask {
  completed: boolean;
  priority: Priority;
  deadline: Date | string;
  scheduledAt: Date | string;
}

const priorityWeight: Record<Priority, number> = {
  low: 100,
  medium: 200,
  high: 300,
  urgent: 400,
};

/**
 * Produces an explainable urgency score. Completed tasks always sink; pending
 * tasks combine declared priority, deadline pressure, and readiness to start.
 */
export function calculateSmartScore(
  task: RankableTask,
  now = new Date()
): number {
  if (task.completed) {
    return -10_000;
  }

  const hour = 60 * 60 * 1000;
  const hoursToDeadline =
    (new Date(task.deadline).getTime() - now.getTime()) / hour;
  const hoursToStart =
    (new Date(task.scheduledAt).getTime() - now.getTime()) / hour;

  let deadlineScore: number;
  if (hoursToDeadline < 0) {
    deadlineScore = 300 + Math.min(Math.abs(hoursToDeadline), 168) / 4;
  } else {
    deadlineScore = Math.max(0, 180 - hoursToDeadline * 2);
  }

  const scheduleScore = hoursToStart <= 0 ? 40 : Math.max(0, 40 - hoursToStart);
  return priorityWeight[task.priority] + deadlineScore + scheduleScore;
}
