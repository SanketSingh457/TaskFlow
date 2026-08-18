import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { defaultFilters } from '../config/constants';
import { getErrorMessage, taskApi } from '../services/api';
import type { Task, TaskFilters, TaskPayload, TaskStats } from '../types';

interface TasksState {
  items: Task[];
  stats: TaskStats;
  filters: TaskFilters;
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: TasksState = {
  items: [],
  stats: { total: 0, pending: 0, completed: 0, overdue: 0, categories: [] },
  filters: defaultFilters,
  loading: false,
  mutating: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetch',
  async (filters: TaskFilters, { rejectWithValue }) => {
    try {
      return await taskApi.list(filters);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchStats = createAsyncThunk(
  'tasks/stats',
  async (_, { rejectWithValue }) => {
    try {
      return await taskApi.stats();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const addTask = createAsyncThunk(
  'tasks/add',
  async (payload: TaskPayload, { rejectWithValue }) => {
    try {
      return await taskApi.create(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const editTask = createAsyncThunk(
  'tasks/edit',
  async (
    { id, payload }: { id: string; payload: TaskPayload },
    { rejectWithValue },
  ) => {
    try {
      return await taskApi.update(id, payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const toggleTask = createAsyncThunk(
  'tasks/toggle',
  async (id: string, { rejectWithValue }) => {
    try {
      return await taskApi.toggle(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const removeTask = createAsyncThunk(
  'tasks/remove',
  async (id: string, { rejectWithValue }) => {
    try {
      return await taskApi.remove(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<TaskFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearTaskError: state => {
      state.error = null;
    },
    resetTasks: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTasks.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload ?? 'Unable to load tasks');
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });

    for (const thunk of [addTask, editTask, toggleTask]) {
      builder
        .addCase(thunk.pending, state => {
          state.mutating = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.mutating = false;
          const index = state.items.findIndex(
            task => task.id === action.payload.id,
          );
          if (index >= 0) state.items[index] = action.payload;
          else state.items.unshift(action.payload);
        })
        .addCase(thunk.rejected, (state, action) => {
          state.mutating = false;
          state.error = String(action.payload ?? 'Unable to save task');
        });
    }

    builder
      .addCase(removeTask.pending, state => {
        state.mutating = true;
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = state.items.filter(task => task.id !== action.payload);
      })
      .addCase(removeTask.rejected, (state, action) => {
        state.mutating = false;
        state.error = String(action.payload ?? 'Unable to delete task');
      });
  },
});

export const { setFilters, clearTaskError, resetTasks } = tasksSlice.actions;
export default tasksSlice.reducer;
