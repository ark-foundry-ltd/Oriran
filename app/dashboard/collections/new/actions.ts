// app/dashboard/collections/new/action.ts

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createCollection } from "@/lib/collections";
import { ApiError } from "@/lib/auth";
import { CATEGORIES, VISIBILITIES } from "@/lib/collection-options";

export interface CreateCollectionState {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "description" | "category", string>>;
  values?: { name: string; description: string; category: string; visibility: string };
}

export async function createCollectionAction(
  _prev: CreateCollectionState,
  formData: FormData,
): Promise<CreateCollectionState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const visibility = String(formData.get("visibility") ?? "private");
  const values = { name, description, category, visibility };

  const fieldErrors: NonNullable<CreateCollectionState["fieldErrors"]> = {};
  if (name.length < 1) fieldErrors.name = "Give your collection a name.";
  else if (name.length > 120) fieldErrors.name = "Keep the name under 120 characters.";
  if (description.length > 2000) fieldErrors.description = "Keep the description under 2000 characters.";
  if (!CATEGORIES.some((c) => c.value === category)) fieldErrors.category = "Choose a category.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");

  let id: string;
  try {
    const created = await createCollection(token, {
      name,
      description,
      category: category as (typeof CATEGORIES)[number]["value"],
      visibility: (VISIBILITIES.find((v) => v.value === visibility)?.value ?? "private"),
    });
    id = created.id;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { error: "Your session has expired. Please sign in again.", values };
    }
    return {
      error: err instanceof ApiError ? err.message : "Unexpected error. Please try again.",
      values,
    };
  }

  redirect(`/dashboard/collections/${id}`);
}