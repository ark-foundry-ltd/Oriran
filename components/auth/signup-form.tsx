// components/auth/signup-form.tsx
"use client";

import { useActionState } from "react";
import { signupAction, type SignupState } from "@/app/(auth)/signup/action";

export default function SignupForm() {
  const [state, action, pending] = useActionState<SignupState, FormData>(signupAction, {});
  const fe = state.fieldErrors;

  return (
    <form action={action} className="space-y-4 max-w-sm">
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}

      <div>
        <label htmlFor="displayName">Display name</label>
        <input id="displayName" name="displayName" defaultValue={state.values?.displayName}
          required className="w-full border p-2" />
        {fe?.displayName && <p className="text-sm text-red-600">{fe.displayName}</p>}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email"
          defaultValue={state.values?.email} required className="w-full border p-2" />
        {fe?.email && <p className="text-sm text-red-600">{fe.email}</p>}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password"
          minLength={8} required className="w-full border p-2" />
        {fe?.password && <p className="text-sm text-red-600">{fe.password}</p>}
      </div>

      <div>
        <label htmlFor="confirmPassword">Confirm password</label>
        <input id="confirmPassword" name="confirmPassword" type="password"
          autoComplete="new-password" required className="w-full border p-2" />
      </div>

      <button type="submit" disabled={pending} className="w-full bg-black text-white p-2">
        {pending ? "Creating account…" : "Sign up"}
      </button>
    </form>
  );
}