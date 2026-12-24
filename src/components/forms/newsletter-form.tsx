"use client";
import { useActionState, useId } from "react";
import { newsletterAction } from "@/app/actions";

export function NewsletterForm() {
  const [state, run, pending] = useActionState(newsletterAction, {});
  const id = useId();
  if (state.ok) return <p role="status" className="font-display text-2xl font-bold text-mango">{state.message}</p>;
  const error = state.errors?.email ?? state.message;
  return (
    <form action={run} noValidate>
      <label htmlFor={id} className="mb-1.5 block font-semibold">Email address</label>
      <div className="flex gap-2">
        <input id={id} key={state.values?.email} name="email" type="email" autoComplete="email" defaultValue={state.values?.email} className="input" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} />
        <button className="btn btn-mango btn-sm" disabled={pending}>Join</button>
      </div>
      {error && <p id={`${id}-e`} role="alert" className="mt-2 font-semibold text-mango">{error}</p>}
    </form>
  );
}
