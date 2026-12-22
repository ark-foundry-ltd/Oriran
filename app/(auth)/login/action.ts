// app/(auth)/login/action.ts

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { loginUser, ApiError } from "@/lib/auth";

export interface LoginState {
    error?: string;
    fieldErrors?: Partial<Record<"email" | "password", string>>;
    values?: { email: string, password: string } 
}

export async function LoginAction(
    _prev: LoginState,
    formData: FormData,
): Promise<LoginState> {
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const values = { email, password };

    const fieldErrors: NonNullable<LoginState["fieldErrors"]> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) fieldErrors.email = "Enter a valid email.";
    if (password.length < 10) fieldErrors.password = "Use at least 10 characters.";
    if (Object.keys(fieldErrors).length) return { fieldErrors, values };

    try {
        const { accessToken, refreshToken } = await loginUser({ email, password });

        const jar = await cookies();
        const base = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax" as const,
            path: "/",
        };
        jar.set("access_token", accessToken, { ...base, maxAge: 60 * 15 });
    jar.set("refresh_token", refreshToken, { ...base, maxAge: 60 * 60 * 24 * 30 });
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 409) return { fieldErrors: { email: err.message }, values };
      return { error: err.message, values };
    }
    return { error: "Unexpected error. Please try again.", values };
  }

  redirect("/dashboard"); // outside try/catch: redirect works by throwing
}