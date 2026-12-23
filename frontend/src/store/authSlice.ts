import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  active: boolean;
  emailVerified: boolean;
  mfaEnabled: boolean;
  roles: string[];
  department?: string;
  jobTitle?: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  sessionUid: string | null;
  user: UserSummary | null;
  darkTheme: boolean;
}

const storedUser = localStorage.getItem('sv_user');

const initialState: AuthState = {
  accessToken: localStorage.getItem('sv_access_token'),
  refreshToken: localStorage.getItem('sv_refresh_token'),
  sessionUid: localStorage.getItem('sv_session_uid'),
  user: storedUser ? JSON.parse(storedUser) : null,
  darkTheme: localStorage.getItem('sv_theme') !== 'light',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ accessToken: string; refreshToken: string; sessionUid: string; user: UserSummary }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.sessionUid = action.payload.sessionUid;
      state.user = action.payload.user;
      localStorage.setItem('sv_access_token', action.payload.accessToken);
      localStorage.setItem('sv_refresh_token', action.payload.refreshToken);
      localStorage.setItem('sv_session_uid', action.payload.sessionUid);
      localStorage.setItem('sv_user', JSON.stringify(action.payload.user));
    },
    updateUser(state, action: PayloadAction<UserSummary>) {
      state.user = action.payload;
      localStorage.setItem('sv_user', JSON.stringify(action.payload));
    },
    toggleTheme(state) {
      state.darkTheme = !state.darkTheme;
      localStorage.setItem('sv_theme', state.darkTheme ? 'dark' : 'light');
    },
    clearSession(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.sessionUid = null;
      state.user = null;
      localStorage.removeItem('sv_access_token');
      localStorage.removeItem('sv_refresh_token');
      localStorage.removeItem('sv_session_uid');
      localStorage.removeItem('sv_user');
    },
  },
});

export const { setSession, updateUser, toggleTheme, clearSession } = authSlice.actions;
export default authSlice.reducer;
