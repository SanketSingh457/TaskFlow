import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_API_URL, STORAGE_KEYS } from '../config/constants';
import type { User } from '../types';

export async function saveSession(token: string, user: User): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(STORAGE_KEYS.token, token),
    AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user)),
  ]);
}

export async function loadSession(): Promise<{
  token: string;
  user: User;
} | null> {
  const [token, rawUser] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.token),
    AsyncStorage.getItem(STORAGE_KEYS.user),
  ]);
  if (!token || !rawUser) return null;
  try {
    return { token, user: JSON.parse(rawUser) as User };
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(STORAGE_KEYS.token),
    AsyncStorage.removeItem(STORAGE_KEYS.user),
  ]);
}

export async function getApiUrl(): Promise<string> {
  return (await AsyncStorage.getItem(STORAGE_KEYS.apiUrl)) ?? DEFAULT_API_URL;
}

export async function saveApiUrl(url: string): Promise<string> {
  const normalized = url.trim().replace(/\/+$/, '');
  await AsyncStorage.setItem(STORAGE_KEYS.apiUrl, normalized);
  return normalized;
}
