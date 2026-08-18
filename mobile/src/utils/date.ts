export function formatDateTime(value: string | Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatShortDate(value: string | Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

export function formatShortTime(value: string | Date): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function getDueLabel(
  deadline: string,
  completed: boolean,
  now = new Date(),
): string {
  if (completed) return 'Completed';
  const milliseconds = new Date(deadline).getTime() - now.getTime();
  const minutes = Math.round(milliseconds / 60_000);
  if (minutes < 0) {
    const overdueMinutes = Math.abs(minutes);
    if (overdueMinutes < 60) return `${overdueMinutes}m overdue`;
    if (overdueMinutes < 1440)
      return `${Math.floor(overdueMinutes / 60)}h overdue`;
    return `${Math.floor(overdueMinutes / 1440)}d overdue`;
  }
  if (minutes < 60) return `Due in ${Math.max(1, minutes)}m`;
  if (minutes < 1440) return `Due in ${Math.round(minutes / 60)}h`;
  if (minutes < 2880) return 'Due tomorrow';
  return `Due in ${Math.round(minutes / 1440)}d`;
}

export function isOverdue(deadline: string, completed: boolean): boolean {
  return !completed && new Date(deadline).getTime() < Date.now();
}
