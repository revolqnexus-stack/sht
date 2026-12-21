"use client";

import { useActionState } from "react";

import { signIn, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    signIn,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-oxblood">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="abtn abtn-primary">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
