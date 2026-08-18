export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatusFilter = 'all' | 'pending' | 'completed';
export type TaskSort =
  | 'smart'
  | 'deadline'
  | 'scheduledAt'
  | 'priority'
  | 'createdAt';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  scheduledAt: string;
  deadline: string;
  priority: Priority;
  category: string;
  tags: string[];
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  smartScore: number;
}

export interface TaskPayload {
  title: string;
  description: string;
  scheduledAt: string;
  deadline: string;
  priority: Priority;
  category: string;
  tags: string[];
}

export interface TaskFilters {
  status: TaskStatusFilter;
  priority: Priority | 'all';
  category?: string;
  search?: string;
  sortBy: TaskSort;
  order: 'asc' | 'desc';
}

export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  overdue: number;
  categories: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  details?: unknown;
}
