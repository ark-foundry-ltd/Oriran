"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  createCollectionAction,
  type CreateCollectionState,
} from "@/app/dashboard/collections/new/actions";
import { CATEGORIES, VISIBILITIES } from "@/lib/collection-options";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-sec-clr/20 bg-wht-clr px-3.5 py-2.5 text-sec-clr font-sans-display " +
  "placeholder:text-sec-clr/40 outline-none transition focus:border-pry-clr focus:ring-2 focus:ring-acc-clr/40 " +
  "aria-[invalid=true]:border-red-600";
const labelClass = "block text-sm font-medium text-sec-clr font-sans-display";
const errorClass = "mt-1.5 text-sm text-red-600 font-sans-display";

export default function CreateCollectionForm() {
  const [state, action, pending] = useActionState<CreateCollectionState, FormData>(
    createCollectionAction,
    {},
  );
  const fe = state.fieldErrors;
  const v = state.values;

  return (
    <form action={action} noValidate className="space-y-5">
      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-600/30 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 font-sans-display"
        >
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="name" className={labelClass}>Collection name</label>
        <input
          id="name" name="name" required maxLength={120}
          placeholder="The Ememe Family Tree"
          defaultValue={v?.name}
          aria-invalid={!!fe?.name}
          className={fieldClass}
        />
        {fe?.name && <p className={errorClass}>{fe.name}</p>}
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description (optional)</label>
        <textarea
          id="description" name="description" rows={3} maxLength={2000}
          placeholder="What is this collection about?"
          defaultValue={v?.description}
          aria-invalid={!!fe?.description}
          className={fieldClass}
        />
        {fe?.description && <p className={errorClass}>{fe.description}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={labelClass}>Category</label>
          <select
            id="category" name="category" required
            defaultValue={v?.category ?? ""}
            aria-invalid={!!fe?.category}
            className={fieldClass}
          >
            <option value="" disabled>Choose one</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          {fe?.category && <p className={errorClass}>{fe.category}</p>}
        </div>

        <div>
          <label htmlFor="visibility" className={labelClass}>Who can see it</label>
          <select
            id="visibility" name="visibility"
            defaultValue={v?.visibility ?? "private"}
            className={fieldClass}
          >
            {VISIBILITIES.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-pry-clr px-5 py-2.5 text-sm font-semibold text-tet-clr transition hover:bg-pry-clr/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr disabled:cursor-not-allowed disabled:opacity-70 font-sans-display"
        >
          {pending ? "Creating…" : "Create collection"}
        </button>
        <Link href="/dashboard" className="text-sm font-medium text-sec-clr hover:underline font-sans-display">
          Cancel
        </Link>
      </div>
    </form>
  );
}