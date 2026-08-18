import type { Task } from '../types';

export type RootStackParamList = {
  Home: undefined;
  TaskForm: { task?: Task } | undefined;
};
