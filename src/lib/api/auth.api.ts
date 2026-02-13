import { api } from "@/lib/axios";
import type { AuthResponse, LoginCredentials, RefreshResponse } from "@/types/auth";

const AUTH_BASE = "/auth";

/**
 * Sign in with email and password.
 * Returns tokens and user; throws on invalid credentials or server error.
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(`${AUTH_BASE}/login`, credentials);
  return data;
}

/**
 * Exchange refresh token for a new access token.
 * Used by axios interceptor on 401; must not add Bearer header or trigger refresh loop.
 */
export async function refreshToken(refreshTokenValue: string): Promise<RefreshResponse> {
  const { data } = await api.post<RefreshResponse>(
    `${AUTH_BASE}/refresh`,
    { refreshToken: refreshTokenValue },
    { _skipAuth: true, _isRefreshRequest: true }
  );
  return data;
}
