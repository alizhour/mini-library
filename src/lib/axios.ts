import axios from "axios";
import type { Store } from "@reduxjs/toolkit";
import type { RootState } from "@/store";
import { logout, setAccessToken } from "@/store/slices/authSlice";
import type { RefreshResponse } from "@/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Extend Axios config for auth behavior (avoid adding token to refresh call, avoid refresh loop). */
declare module "axios" {
  interface AxiosRequestConfig {
    _skipAuth?: boolean;
    _isRefreshRequest?: boolean;
    _retry?: boolean;
  }
}

let authStore: Store<RootState> | null = null;

/**
 * Call once when app mounts (e.g. in Providers) so interceptors can read auth state and dispatch.
 */
export function configureAuth(store: Store<RootState>): void {
  if (authStore !== null) return;
  authStore = store;

  api.interceptors.request.use((config) => {
    if (config._skipAuth) return config;
    const state = store.getState();
    const token = state.auth.accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status !== 401) return Promise.reject(error);
      if (originalRequest._isRefreshRequest) {
        store.dispatch(logout());
        return Promise.reject(error);
      }
      if (originalRequest._retry) return Promise.reject(error);

      const refreshTokenValue = store.getState().auth.refreshToken;
      if (!refreshTokenValue) {
        store.dispatch(logout());
        return Promise.reject(error);
      }

      try {
        const { data } = await api.post<RefreshResponse>("/auth/refresh", {
          refreshToken: refreshTokenValue,
        }, { _skipAuth: true, _isRefreshRequest: true });
        store.dispatch(setAccessToken(data));
        originalRequest._retry = true;
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch {
        store.dispatch(logout());
        return Promise.reject(error);
      }
    }
  );
}
