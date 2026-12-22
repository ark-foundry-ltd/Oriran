"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logoutUser, logoutAllUser } from "@/lib/auth";

async function clearSession() {
  const jar = await cookies();
  jar.delete("access_token");
  jar.delete("refresh_token");
}

// This device only
export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  const refreshToken = jar.get("refresh_token")?.value;

  if (refreshToken) {
    try {
      await logoutUser(refreshToken);
    } catch {
      // Still sign out locally if the API is unreachable
    }
  }

  await clearSession();
  redirect("/login");
}

// Every device
export async function logoutAllAction(): Promise<void> {
  const jar = await cookies();
  const accessToken = jar.get("access_token")?.value;
  const refreshToken = jar.get("refresh_token")?.value;

  try {
    if (accessToken) await logoutAllUser(accessToken);
    else if (refreshToken) await logoutUser(refreshToken);
  } catch {
    // Fall through to local sign-out
  }

  await clearSession();
  redirect("/login");
}