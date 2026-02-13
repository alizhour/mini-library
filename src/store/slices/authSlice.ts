import { createSlice } from "@reduxjs/toolkit";
import type { AuthResponse, AuthState, RefreshResponse, User } from "@/types/auth";

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  expiresIn: null,
  isAuthenticated: false,
};

function setCredentialsFromResponse(state: AuthState, payload: AuthResponse): void {
  state.user = payload.user;
  state.accessToken = payload.accessToken;
  state.refreshToken = payload.refreshToken;
  state.expiresIn = payload.expiresIn;
  state.isAuthenticated = true;
}

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: { payload: AuthResponse }) {
      setCredentialsFromResponse(state, action.payload);
    },
    setAccessToken(state, action: { payload: RefreshResponse }) {
      state.accessToken = action.payload.accessToken;
      state.expiresIn = action.payload.expiresIn;
    },
    setUser(state, action: { payload: User | null }) {
      state.user = action.payload;
      if (!action.payload) state.isAuthenticated = false;
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.expiresIn = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, setAccessToken, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
