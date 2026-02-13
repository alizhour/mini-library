import { AxiosError } from "axios";

/** Backend validation/error message shape (NestJS ValidationPipe, etc.) */
interface ApiErrorBody {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

/**
 * Normalize API errors to a single user-facing message.
 * Handles Axios errors, backend message array, and network errors.
 */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorBody | undefined;
    if (data?.message) {
      if (Array.isArray(data.message)) return data.message[0] ?? "Request failed.";
      return data.message;
    }
    if (data?.error && typeof data.error === "string") return data.error;
    if (error.response?.status === 401) return "Invalid email or password.";
    if (error.response?.status === 403) return "You don't have permission to do this.";
    if (error.response?.status && error.response.status >= 500)
      return "Something went wrong. Please try again later.";
    if (error.code === "ERR_NETWORK") return "Network error. Check your connection.";
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
