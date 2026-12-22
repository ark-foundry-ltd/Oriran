// src/app/dashboard/welcome-action.ts
"use server";

import { cookies } from "next/headers";
import { getCurrentUser, ApiError } from "@/lib/auth";

export async function getGreetingName(): Promise<string | null> {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return null;
  try {
    return (await getCurrentUser(token)).displayName;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}