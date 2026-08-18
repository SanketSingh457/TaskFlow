import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authApi, getErrorMessage } from '../services/api';
import { clearSession, loadSession, saveSession } from '../services/storage';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
  initialized: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
  initialized: false,
};

export const restoreSession = createAsyncThunk(
  'auth/restore',
  async (_, { rejectWithValue }) => {
    try {
      const session = await loadSession();
      if (!session) return null;
      const user = await authApi.me();
      await saveSession(session.token, user);
      return { ...session, user };
    } catch (error) {
      await clearSession();
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (input: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const session = await authApi.login(input);
      await saveSession(session.token, session.user);
      return session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    input: { name: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const session = await authApi.register(input);
      await saveSession(session.token, session.user);
      return session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await clearSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.pending, state => {
        state.status = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.initialized = true;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
        state.token = action.payload?.token ?? null;
        state.user = action.payload?.user ?? null;
      })
      .addCase(restoreSession.rejected, state => {
        state.initialized = true;
        state.status = 'unauthenticated';
        state.token = null;
        state.user = null;
      });

    for (const thunk of [loginUser, registerUser]) {
      builder
        .addCase(thunk.pending, state => {
          state.status = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'authenticated';
          state.token = action.payload.token;
          state.user = action.payload.user;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'unauthenticated';
          state.error = String(action.payload ?? 'Authentication failed');
        });
    }

    builder.addCase(logoutUser.fulfilled, state => {
      state.status = 'unauthenticated';
      state.token = null;
      state.user = null;
      state.error = null;
    });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
