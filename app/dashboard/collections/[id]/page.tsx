import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import TreeCanvas from "@/components/collections/tree-canvas";
import { getCollection } from "@/lib/collections";
import { getTreeData } from "@/lib/tree";
import { ApiError } from "@/lib/auth";

async function load(token: string, id: string) {
  try {
    return await Promise.all([getCollection(token, id), getTreeData(token, id)]);
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 401) redirect("/login");
      if (err.status === 404 || err.status === 400) notFound();
    }
    throw err;
  }
}

async function CollectionView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");
  const [collection, tree] = await load(token, id);

  return (
    <>
      <h1 className="font-serif-display text-3xl font-semibold text-pry-clr">{collection.name}</h1>
      {collection.description && (
        <p className="mt-1 text-sm text-sec-clr/70">{collection.description}</p>
      )}
      <TreeCanvas
        key={id}
        collectionId={id}
        canEdit={collection.myRole !== null && collection.myRole !== "viewer"}
        {...tree}
      />
    </>
  );
}

export default function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="px-6 py-8 font-sans-display text-sec-clr lg:px-10">
      <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded bg-sec-clr/10" />}>
        <CollectionView params={params} />
      </Suspense>
    </main>
  );
}