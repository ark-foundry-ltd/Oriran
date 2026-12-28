"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/auth";
import type { Relationship } from "@/lib/tree";
import { createEntity, createRelationship, deleteRelationship } from "@/lib/tree";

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

export async function removeLinkAction(collectionId: string, id: string) {
  return mutate(collectionId, (t) => deleteRelationship(t, collectionId, id));
}

// The API can't PATCH a type, so replace the link and restore it if that fails.
export async function changeLinkAction(collectionId: string, old: Relationship, type: string) {
  const { fromEntityId: from, toEntityId: to } = old;
  const notes = old.notes ?? undefined;
  const result = await mutate(collectionId, async (t) => {
    await deleteRelationship(t, collectionId, old.id);
    try {
      await createRelationship(t, collectionId, from, to, type, { notes });
    } catch (err) {
      await createRelationship(t, collectionId, from, to, old.relationshipType, {
        notes,
        confidence: old.confidence,
        verificationStatus: old.verificationStatus,
      });
      throw err;
    }
  });
  // Refresh even on failure, since a restored link has a new id.
  revalidatePath(`/dashboard/collections/${collectionId}`);
  return result;
}