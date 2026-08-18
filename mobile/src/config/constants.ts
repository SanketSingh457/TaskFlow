import { Priority, TaskFilters } from '../types';

// Replace only this value after Railway generates the production HTTPS domain.
// Until then, development builds continue to use the Android emulator loopback.
export const PRODUCTION_API_URL = 'https://YOUR_RAILWAY_PUBLIC_DOMAIN/api';
const LOCAL_API_URL = 'http://10.0.2.2:4000/api';
export const DEFAULT_API_URL = PRODUCTION_API_URL.includes(
  'YOUR_RAILWAY_PUBLIC_DOMAIN',
)
  ? LOCAL_API_URL
  : PRODUCTION_API_URL;
export const STORAGE_KEYS = {
  token: '@taskflow/token',
  user: '@taskflow/user',
  apiUrl: '@taskflow/api-url',
} as const;

export const priorities: Priority[] = ['low', 'medium', 'high', 'urgent'];
export const defaultFilters: TaskFilters = {
  status: 'all',
  priority: 'all',
  sortBy: 'smart',
  order: 'asc',
};
