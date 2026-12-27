import api from "./api";
import { toApiError } from "./auth";

export interface TreeEntity {
  id: string;
  name: string;
}

export interface Relationship {
  id: string;
  fromEntityId: string; // parent
  toEntityId: string; // child
  relationshipType: string;
}

// The shape GET /relationships returns.
interface RelationshipRow {
  id: string;
  from: { id: string };
  to: { id: string };
  type: { key: string };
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
    const [entities, rows] = await Promise.all([
      listAll<TreeEntity>(token, `${base}/entities`),
      listAll<RelationshipRow>(token, `${base}/relationships`),
    ]);
    const relationships: Relationship[] = rows.map((r) => ({
      id: r.id,
      fromEntityId: r.from.id,
      toEntityId: r.to.id,
      relationshipType: r.type.key,
    }));
    return { entities, relationships };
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

export async function createParentLink(
  token: string,
  collectionId: string,
  parentId: string,
  childId: string,
) {
  try {
    await api.post(
      `/collections/${collectionId}/relationships`,
      { fromEntityId: parentId, toEntityId: childId, relationshipType: "biological_parent" },
      auth(token),
    );
  } catch (err) {
    throw toApiError(err, "Could not save this link");
  }
}