"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/auth";
import { createEntity, createRelationship } from "@/lib/tree";

async function mutate(collectionId: string, task: (token: string) => Promise<void>) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");
  try {
    await task(token);
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    if (err.status === 401) redirect("/login");
    return { error: err.message };
  }
  revalidatePath(`/dashboard/collections/${collectionId}`);
  return {};
}

export async function addEntityAction(collectionId: string, name: string) {
  return mutate(collectionId, (t) => createEntity(t, collectionId, name));
}

export async function linkAction(
  collectionId: string,
  fromId: string,
  toId: string,
  type: string,
) {
  return mutate(collectionId, (t) => createRelationship(t, collectionId, fromId, toId, type));
}