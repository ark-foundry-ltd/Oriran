import api from "./api";
import { isAxiosError } from "axios";

export interface RegisterData {
  email: string;
  displayName: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

interface ApiErrorBody {
  message?: string | string[];
  error?: string;
  errors?: Record<string, string[]>;
}

export function toApiError(err: unknown, fallback: string): ApiError {
  if (isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) {
      return new ApiError(0, "Cannot reach the server. Check your connection.");
    }
    const { status, data: body } = err.response;
    const msg = Array.isArray(body?.message)
      ? body.message.join(". ")
      : body?.message || body?.error || fallback;
    return new ApiError(status, msg, body?.errors);
  }
  return new ApiError(500, "Something went wrong. Please try again.");
}

export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    const res = await api.post<AuthResponse>("/auth/register", {
      email: data.email.trim().toLowerCase(),
      displayName: data.displayName.trim(),
      password: data.password,
    });
    return res.data;
  } catch (err) {
    throw toApiError(err, "Registration failed");
  }
}

export async function loginUser(data: LoginData): Promise<AuthResponse> {
  try {
    const res = await api.post<AuthResponse>("/auth/login", {
      email: data.email.trim().toLowerCase(),
      password: data.password,
    });
    return res.data;
  } catch (err) {
    throw toApiError(err, "Login failed");
  }
}

export async function logoutUser(refreshToken: string): Promise<void> {
  try {
    await api.post("/auth/logout", { refreshToken });
  } catch (err) {
    throw toApiError(err, "Logout failed");
  }
}

export async function logoutAllUser(accessToken: string): Promise<void> {
  try {
    await api.post("/auth/logout-all", null, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch (err) {
    throw toApiError(err, "Logout failed");
  }
}

export async function getCurrentUser(accessToken: string): Promise<AuthUser> {
  try {
    const res = await api.get<AuthUser>("/auth/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return res.data;
  } catch (err) {
    throw toApiError(err, "Could not load your profile");
  }
}