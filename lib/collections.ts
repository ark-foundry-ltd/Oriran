import api from "./api";
import { toApiError } from "./auth";
import type { Category, Visibility } from "./collection-options";

export interface Collection {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  category: Category;
  visibility: Visibility;
  createdAt: string;
  updatedAt: string;
  myRole: "owner" | "editor" | "contributor" | "viewer" | null;
}

export interface CreateCollectionData {
  name: string;
  description?: string;
  category: Category;
  visibility: Visibility;
}

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function listCollections(token: string): Promise<Collection[]> {
  try {
    const res = await api.get<Collection[]>("/collections", auth(token));
    return res.data;
  } catch (err) {
    throw toApiError(err, "Could not load your collections");
  }
}

export async function getCollection(token: string, id: string): Promise<Collection> {
  try {
    const res = await api.get<Collection>(`/collections/${id}`, auth(token));
    return res.data;
  } catch (err) {
    throw toApiError(err, "Could not load this collection");
  }
}

export async function createCollection(
  token: string,
  data: CreateCollectionData,
): Promise<Collection> {
  try {
    const res = await api.post<Collection>(
      "/collections",
      {
        name: data.name.trim(),
        ...(data.description?.trim() ? { description: data.description.trim() } : {}),
        category: data.category,
        visibility: data.visibility,
      },
      auth(token),
    );
    return res.data;
  } catch (err) {
    throw toApiError(err, "Could not create the collection");
  }
}