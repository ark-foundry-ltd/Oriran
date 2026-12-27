import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FolderIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { listCollections, type Collection } from "@/lib/collections";
import { ApiError } from "@/lib/auth";
import { CATEGORIES } from "@/lib/collection-options";

const categoryLabel = (value: string) =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value;

export default async function CollectionsList() {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");

  let collections: Collection[];
  try {
    collections = await listCollections(token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) redirect("/login");
    throw err;
  }

  if (collections.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-sec-clr/25 bg-wht-clr p-10 text-center">
        <FolderIcon size={40} className="mx-auto text-acc-clr" />
        <h2 className="mt-3 font-serif-display text-xl font-semibold text-pry-clr">
          No collections yet
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-sec-clr/70">
          Create your first collection to begin documenting the people, places and
          histories that connect you.
        </p>
        <Link
          href="/dashboard/collections/new"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-acc-clr px-4 py-2.5 text-sm font-semibold text-pry-clr transition hover:brightness-110"
        >
          <PlusIcon size={16} weight="bold" /> Create your first collection
        </Link>
      </section>
    );
  }

  return (
    <section aria-label="Your collections">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map((c) => (
          <li key={c.id}>
            <Link
              href={`/dashboard/collections/${c.id}`}
              className="block h-full rounded-2xl border border-sec-clr/10 bg-wht-clr p-5 shadow-sm transition hover:border-acc-clr/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-acc-clr"
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-acc-clr">
                <span>{categoryLabel(c.category)}</span>
                <span className="text-sec-clr/50 capitalize">{c.visibility}</span>
              </div>
              <h3 className="mt-3 font-serif-display text-xl font-semibold text-pry-clr">
                {c.name}
              </h3>
              {c.description && (
                <p className="mt-1 line-clamp-2 text-sm text-sec-clr/70">{c.description}</p>
              )}
              <p className="mt-4 text-xs text-sec-clr/50">
                {c.myRole === "owner" ? "Owner" : `Shared with you as ${c.myRole}`}
                {" · "}
                Created {new Date(c.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}