import type { Priority, Task } from '../types';

const weights: Record<Priority, number> = {
  low: 100,
  medium: 200,
  high: 300,
  urgent: 400,
};

export function calculateSmartScore(
  task: Pick<Task, 'completed' | 'priority' | 'deadline' | 'scheduledAt'>,
  now = new Date(),
): number {
  if (task.completed) return -10_000;
  const hour = 3_600_000;
  const toDeadline = (new Date(task.deadline).getTime() - now.getTime()) / hour;
  const toStart = (new Date(task.scheduledAt).getTime() - now.getTime()) / hour;
  const deadlineScore =
    toDeadline < 0
      ? 300 + Math.min(Math.abs(toDeadline), 168) / 4
      : Math.max(0, 180 - toDeadline * 2);
  const scheduleScore = toStart <= 0 ? 40 : Math.max(0, 40 - toStart);
  return weights[task.priority] + deadlineScore + scheduleScore;
}
