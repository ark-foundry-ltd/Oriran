"use client";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6 font-sans-display text-sec-clr">
      <div className="max-w-sm text-center">
        <h1 className="font-serif-display text-2xl font-semibold text-pry-clr">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-sec-clr/70">
          We couldn&apos;t load this page. Check your connection and try again.
        </p>
        <button
          onClick={reset}
          className="mt-5 rounded-lg bg-pry-clr px-4 py-2.5 text-sm font-semibold text-tet-clr hover:bg-pry-clr/90"
        >
          Try again
        </button>
      </div>
    </main>
  );
}