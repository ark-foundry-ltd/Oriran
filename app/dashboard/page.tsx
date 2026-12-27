import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import Welcome from "@/components/dashboard/welcome";
import CollectionsList from "@/components/collections/collections-list";

function ListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-2xl bg-sec-clr/10" />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="px-6 py-8 font-sans-display text-sec-clr lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded bg-sec-clr/10" />}>
            <Welcome />
          </Suspense>
          <p className="mt-1 text-sm text-sec-clr/70">Your collections</p>
        </div>

        <Link
          href="/dashboard/collections/new"
          className="inline-flex items-center gap-2 rounded-lg bg-pry-clr px-4 py-2.5 text-sm font-semibold text-tet-clr transition hover:bg-pry-clr/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr"
        >
          <PlusIcon size={16} weight="bold" /> New collection
        </Link>
      </header>

      <div className="mt-8">
        <Suspense fallback={<ListSkeleton />}>
          <CollectionsList />
        </Suspense>
      </div>
    </main>
  );
}