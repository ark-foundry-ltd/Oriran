// src/app/dashboard/page.tsx

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon, FolderIcon, UsersThreeIcon, ClockIcon } from "@phosphor-icons/react";
import Welcome from "@/components/dashboard/welcome";

const stats = [
  { label: "Collections", value: "0", icon: FolderIcon },
  { label: "People", value: "0", icon: UsersThreeIcon },
  { label: "Recent edits", value: "0", icon: ClockIcon },
];

export default function DashboardPage() {
  return (
    <main className="px-6 py-8 font-sans-display text-sec-clr lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded bg-sec-clr/10" />}>
            <Welcome />
          </Suspense>
          <p className="mt-1 text-sm text-sec-clr/70">
            Every origin has a story. Start preserving yours.
          </p>
        </div>

        <Link
          href="/dashboard/collections/new"
          className="inline-flex items-center gap-2 rounded-lg bg-pry-clr px-4 py-2.5 text-sm font-semibold text-tet-clr transition hover:bg-pry-clr/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr"
        >
          <PlusIcon size={16} weight="bold" /> New collection
        </Link>
      </header>

      <section aria-label="Summary" className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-sec-clr/10 bg-wht-clr p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-sm text-sec-clr/70">
              {label}
              <Icon size={20} className="text-acc-clr" />
            </div>
            <p className="mt-3 font-serif-display text-3xl font-semibold text-sec-clr">
              {value}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-2xl border border-dashed border-sec-clr/25 bg-wht-clr p-10 text-center">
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
          Start a Collection
        </Link>
      </section>
    </main>
  );
}