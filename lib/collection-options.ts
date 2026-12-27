// lib/collection-options.ts

export const CATEGORIES = [
  { value: "human", label: "People and family" },
  { value: "animal", label: "Animals and lineages" },
  { value: "plant", label: "Plants" },
  { value: "place", label: "Places" },
  { value: "object", label: "Objects and heirlooms" },
] as const;

export const VISIBILITIES = [
  { value: "private", label: "Private, only me" },
  { value: "shared", label: "Shared, invited people" },
  { value: "public", label: "Public, anyone with the link" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];
export type Visibility = (typeof VISIBILITIES)[number]["value"];