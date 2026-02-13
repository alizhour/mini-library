/** User returned by auth API (no sensitive data). */
export interface User {
  id: string;
  email: string;
  role?: string;
}

/** Payload sent to POST /auth/login */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Tokens + user returned by POST /auth/login */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

/** Payload returned by POST /auth/refresh */
export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}

/** Auth state stored in Redux */
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  isAuthenticated: boolean;
}
