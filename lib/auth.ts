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

export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    const res = await api.post<AuthResponse>("/auth/register", {
      email: data.email.trim().toLowerCase(),
      displayName: data.displayName.trim(),
      password: data.password,
    });
    return res.data;
  } catch (err) {
    if (isAxiosError<ApiErrorBody>(err)) {
      if (!err.response) {
        throw new ApiError(0, "Cannot reach the server. Check your connection.");
      }
      const { status, data: body } = err.response;
      const msg = Array.isArray(body?.message)
        ? body.message.join(". ")
        : body?.message || body?.error || "Registration failed";
      throw new ApiError(status, msg, body?.errors);
    }
    throw new ApiError(500, "Something went wrong. Please try again.");
  }
}