// app/(auth)/signup/actions.ts

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { registerUser, ApiError } from "@/lib/auth";

export interface SignupState {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "displayName" | "password", string>>;
  values?: { email: string; displayName: string };
}

export async function signupAction(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const email = String(formData.get("email") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  const values = { email, displayName };

  const fieldErrors: NonNullable<SignupState["fieldErrors"]> = {};
  if (!/^\S+@\S+\.\S+$/.test(email)) fieldErrors.email = "Enter a valid email.";
  if (displayName.length < 2) fieldErrors.displayName = "Name is too short.";
  if (password.length < 10) fieldErrors.password = "Use at least 10 characters.";
  else if (password !== confirm) fieldErrors.password = "Passwords do not match.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  try {
    const { accessToken, refreshToken } = await registerUser({ email, displayName, password });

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