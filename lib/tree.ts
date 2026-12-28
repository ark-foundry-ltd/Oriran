import api from "./api";
import { toApiError } from "./auth";

export interface TreeEntity {
  id: string;
  name: string;
  startDate?: string | null; // birth date
}

export interface Relationship {
  id: string;
  fromEntityId: string; // parent, or one spouse
  toEntityId: string; // child, or the other spouse
  relationshipType: string;
  label: string;
  notes?: string | null;
  confidence?: string;
  verificationStatus?: string;
}

// The shape GET /relationships returns.
interface RelationshipRow {
  id: string;
  from: { id: string };
  to: { id: string };
  type: { key: string; label: string };
  notes: string | null;
  confidence: string;
  verificationStatus: string;
}

export interface RelationshipType {
  key: string;
  label: string;
  notes?: string | null;
  confidence?: string;
  verificationStatus?: string;
}

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });
const PAGE = 100; // ListEntitiesDto max

// Loads every page. Accepts a bare array or { items } / { data }.
async function listAll<T>(token: string, url: string): Promise<T[]> {
  const all: T[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data } = await api.get(url, { ...auth(token), params: { limit: PAGE, offset } });
    const rows: T[] = Array.isArray(data) ? data : (data.items ?? data.data);
    all.push(...rows);
    if (rows.length < PAGE) return all;
  }
}

export async function getTreeData(token: string, collectionId: string) {
  const base = `/collections/${collectionId}`;
  try {
    const [entities, rows, typesRes] = await Promise.all([
      listAll<TreeEntity>(token, `${base}/entities`),
      listAll<RelationshipRow>(token, `${base}/relationships`),
      api.get("/relationship-types", auth(token)),
    ]);
    const relationships: Relationship[] = rows.map((r) => ({
      id: r.id,
      fromEntityId: r.from.id,
      toEntityId: r.to.id,
      relationshipType: r.type.key,
      label: r.type.label,
      notes: r.notes,
      confidence: r.confidence,
      verificationStatus: r.verificationStatus,
    }));
    const body = typesRes.data;
    const types: RelationshipType[] = Array.isArray(body) ? body : (body.items ?? body.data ?? []);
    return { entities, relationships, types };
  } catch (err) {
    throw toApiError(err, "Could not load this tree");
  }
}

export async function createEntity(
  token: string,
  collectionId: string,
  name: string,
) {
  try {
    await api.post(`/collections/${collectionId}/entities`, { name }, auth(token));
  } catch (err) {
    throw toApiError(err, "Could not add this entry");
  }
}

export async function createRelationship(
  token: string,
  collectionId: string,
  fromId: string,
  toId: string,
  relationshipType: string,
  extra: { notes?: string; confidence?: string; verificationStatus?: string } = {},
) {
  try {
    await api.post(
      `/collections/${collectionId}/relationships`,
      { fromEntityId: fromId, toEntityId: toId, relationshipType, ...extra },
      auth(token),
    );
  } catch (err) {
    throw toApiError(err, "Could not save this link");
  }
}

export async function deleteRelationship(token: string, collectionId: string, id: string) {
  try {
    await api.delete(`/collections/${collectionId}/relationships/${id}`, auth(token));
  } catch (err) {
    throw toApiError(err, "Could not remove this relationship");
  }
}