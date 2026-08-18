import type { TaskPayload } from '../types';

export type FieldErrors = Record<string, string>;

interface AuthDraft {
  registerMode: boolean;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface TaskDraft
  extends Omit<TaskPayload, 'scheduledAt' | 'deadline' | 'tags'> {
  scheduledAt: Date;
  deadline: Date;
  tags: string;
}

export function validateAuthDraft(draft: AuthDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (draft.registerMode && draft.name.trim().length < 2)
    errors.name = 'Enter at least 2 characters.';
  if (!/^\S+@\S+\.\S+$/.test(draft.email.trim()))
    errors.email = 'Enter a valid email address.';
  if (draft.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (
    draft.registerMode &&
    !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(draft.password)
  ) {
    errors.password = 'Include uppercase, lowercase, and a number.';
  }
  if (draft.registerMode && draft.confirmPassword !== draft.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function normalizeTags(value: string): string[] {
  return [
    ...new Set(
      value
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
    ),
  ];
}

export function validateTaskDraft(draft: TaskDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (!draft.title.trim()) errors.title = 'A task title is required.';
  if (draft.title.trim().length > 100)
    errors.title = 'Keep the title under 100 characters.';
  if (draft.description.trim().length > 1000)
    errors.description = 'Keep the description under 1000 characters.';
  if (!draft.category.trim()) errors.category = 'Choose or enter a category.';
  if (draft.deadline.getTime() < draft.scheduledAt.getTime()) {
    errors.deadline = 'Deadline cannot be earlier than the scheduled time.';
  }

  const tags = normalizeTags(draft.tags);
  if (tags.length > 8) errors.tags = 'Use no more than 8 tags.';
  if (tags.some(tag => tag.length > 24))
    errors.tags = 'Each tag must be under 24 characters.';
  return errors;
}
