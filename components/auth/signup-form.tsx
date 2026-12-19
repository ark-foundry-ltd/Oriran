"use client";

import { useActionState, useState } from "react";
import {
  UserIcon,
  EnvelopeSimpleIcon,
  LockSimpleIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@phosphor-icons/react";
import { signupAction, type SignupState } from "@/app/(auth)/signup/action";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-txt-clr/20 bg-wht-clr py-2.5 pl-10 pr-3.5 text-txt-clr font-sans-display " +
  "placeholder:text-txt-clr/40 outline-none transition " +
  "focus:border-pry-clr focus:ring-2 focus:ring-acc-clr/40 " +
  "aria-[invalid=true]:border-red-600";

const labelClass = "block text-sm font-medium text-txt-clr font-sans-display";
const errorClass = "mt-1.5 text-sm text-red-600 font-sans-display";
const iconClass =
  "pointer-events-none absolute left-3 top-1/2 mt-[3px] -translate-y-1/2 text-txt-clr/50 transition group-focus-within:text-pry-clr";

export default function SignupForm() {
  const [state, action, pending] = useActionState<SignupState, FormData>(
    signupAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);
  const fe = state.fieldErrors;
  const passwordType = showPassword ? "text" : "password";

  return (
    <div className="w-full max-w-md rounded-2xl border border-txt-clr/10 bg-wht-clr p-8 shadow-lg shadow-pry-clr/5">
      <div className="mb-6">
        <h1 className="font-serif-display text-3xl font-semibold text-pry-clr">
          Create your account
        </h1>
        <p className="mt-2 font-sans-display text-sm text-txt-clr/70">
          Begin tracing your lineage and the records behind it.
        </p>
      </div>

      <form action={action} className="w-full space-y-5" noValidate>
        {state.error && (
          <p
            role="alert"
            className="rounded-lg border border-red-600/30 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 font-sans-display"
          >
            {state.error}
          </p>
        )}

        <div>
          <label htmlFor="displayName" className={labelClass}>
            Display name
          </label>
          <div className="group relative">
            <UserIcon size={20} className={iconClass} />
            <input
              id="displayName"
              name="displayName"
              autoComplete="name"
              placeholder="Your name"
              defaultValue={state.values?.displayName}
              aria-invalid={!!fe?.displayName}
              aria-describedby={fe?.displayName ? "displayName-error" : undefined}
              required
              className={inputClass}
            />
          </div>
          {fe?.displayName && (
            <p id="displayName-error" className={errorClass}>
              {fe.displayName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <div className="group relative">
            <EnvelopeSimpleIcon size={20} className={iconClass} />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={state.values?.email}
              aria-invalid={!!fe?.email}
              aria-describedby={fe?.email ? "email-error" : undefined}
              required
              className={inputClass}
            />
          </div>
          {fe?.email && (
            <p id="email-error" className={errorClass}>
              {fe.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="group relative">
            <LockSimpleIcon size={20} className={iconClass} />
            <input
              id="password"
              name="password"
              type={passwordType}
              autoComplete="new-password"
              placeholder="At least 10 characters"
              minLength={10}
              aria-invalid={!!fe?.password}
              aria-describedby={fe?.password ? "password-error" : undefined}
              required
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 mt-[3px] -translate-y-1/2 text-txt-clr/50 transition hover:text-pry-clr focus-visible:outline-2 focus-visible:outline-acc-clr"
            >
              {showPassword ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
            </button>
          </div>
          {fe?.password && (
            <p id="password-error" className={errorClass}>
              {fe.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm password
          </label>
          <div className="group relative">
            <LockSimpleIcon size={20} className={iconClass} />
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={passwordType}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              required
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-pry-clr px-4 py-2.5 font-medium text-tet-clr transition hover:bg-pry-clr/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr disabled:cursor-not-allowed disabled:opacity-70 font-sans-display"
        >
          {pending && <Spinner />}
          {pending ? "Creating account…" : "Create account"}
        </button>

        <p className="mt-6 text-center text-sm text-txt-clr/70 font-sans-display">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-pry-clr underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}