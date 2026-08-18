import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_API_URL, STORAGE_KEYS } from '../config/constants';
import { getApiUrl } from './storage';
import type {
  ApiErrorBody,
  ApiResponse,
  Task,
  TaskFilters,
  TaskPayload,
  TaskStats,
  User,
} from '../types';

// Free HTTPS hosts can take close to a minute to wake after an idle period.
const client = axios.create({ timeout: 75_000 });

client.interceptors.request.use(async config => {
  config.baseURL = await getApiUrl();
  const token = await AsyncStorage.getItem(STORAGE_KEYS.token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    if (axiosError.response?.data?.message)
      return axiosError.response.data.message;
    if (axiosError.code === 'ECONNABORTED')
      return 'The server took too long to respond.';
    if (!axiosError.response)
      return 'Cannot reach the TaskFlow server. Check the server address.';
  }
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

export const authApi = {
  async register(input: { name: string; email: string; password: string }) {
    const response = await client.post<
      ApiResponse<{ token: string; user: User }>
    >('/auth/register', input);
    return response.data.data;
  },
  async login(input: { email: string; password: string }) {
    const response = await client.post<
      ApiResponse<{ token: string; user: User }>
    >('/auth/login', input);
    return response.data.data;
  },
  async me() {
    const response = await client.get<ApiResponse<{ user: User }>>('/auth/me');
    return response.data.data.user;
  },
};

export const taskApi = {
  async list(filters: TaskFilters) {
    const response = await client.get<ApiResponse<{ tasks: Task[] }>>(
      '/tasks',
      { params: filters },
    );
    return response.data.data.tasks;
  },
  async create(payload: TaskPayload) {
    const response = await client.post<ApiResponse<{ task: Task }>>(
      '/tasks',
      payload,
    );
    return response.data.data.task;
  },
  async update(id: string, payload: Partial<TaskPayload>) {
    const response = await client.patch<ApiResponse<{ task: Task }>>(
      `/tasks/${id}`,
      payload,
    );
    return response.data.data.task;
  },
  async toggle(id: string) {
    const response = await client.patch<ApiResponse<{ task: Task }>>(
      `/tasks/${id}/toggle`,
    );
    return response.data.data.task;
  },
  async remove(id: string) {
    await client.delete(`/tasks/${id}`);
    return id;
  },
  async stats() {
    const response = await client.get<ApiResponse<{ stats: TaskStats }>>(
      '/tasks/stats',
    );
    return response.data.data.stats;
  },
};

export async function checkServer(url = DEFAULT_API_URL): Promise<boolean> {
  const normalized = url.trim().replace(/\/+$/, '');
  const response = await axios.get<ApiResponse<{ status: string }>>(
    `${normalized}/health`,
    {
      timeout: 75_000,
    },
  );
  return response.data.success && response.data.data.status === 'ok';
}
