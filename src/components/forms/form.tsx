"use client";
import { useActionState, useEffect, useId, useRef } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { FormState } from "@/lib/validation";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
type FieldProps = { name: string; label: string; state?: FormState; hint?: string; as?: "input" | "textarea" | "select"; children?: React.ReactNode; className?: string; defaultValue?: string | number | null } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue">;

/** Label, control, hint and error, wired together for screen readers. */
export function Field({ name, label, state, hint, as = "input", children, className = "", defaultValue, ...rest }: FieldProps) {
  const id = useId();
  const error = state?.errors?.[name];
  const value = state?.values?.[name] ?? defaultValue ?? "";
  const props = { id, name, className: "input", "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined, ...rest } as Record<string, unknown>;
  if (rest.type !== "file") props.defaultValue = value;
  // The key remounts the control when a rejected form comes back, so typed values stay.
  const Tag = as as "input";
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{!rest.required && as !== "select" && rest.type !== "file" && <span className="font-normal text-soft"> (optional)</span>}</label>
      <Tag key={String(value)} {...props}>{as === "select" ? children : undefined}</Tag>
      {(error || hint) && <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-semibold text-bad" : "text-soft"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Notice({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`flex items-start gap-2 rounded-field px-4 py-3 font-medium ${state.ok ? "bg-[#d9f3e3] text-good" : "bg-[#ffe1e1] text-bad"}`}>
      {state.ok ? <CircleCheck size={20} className="mt-0.5 flex-none" aria-hidden /> : <CircleAlert size={20} className="mt-0.5 flex-none" aria-hidden />}{state.message}
    </p>
  );
}
export function Submit({ pending, children, className = "btn-grape" }: { pending: boolean; children: React.ReactNode; className?: string }) {
  return <button type="submit" disabled={pending} className={`btn ${className}`}>{pending && <LoaderCircle size={18} className="animate-spin" aria-hidden />}{children}</button>;
}
/** A server-action form that keeps input on error and moves focus to the first problem. */
export function ActionForm({ action, submit, submitClass = "btn-grape", className = "grid gap-5", children, onDone, footer }: {
  action: Action; submit: string; submitClass?: string; className?: string; onDone?: () => void; footer?: React.ReactNode;
  children: (state: FormState) => React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.errors) ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    if (state.ok) { onDone?.(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <form ref={ref} action={run} className={className} noValidate>
      {children(state)}
      <Notice state={state} />
      <div className="flex flex-wrap items-center gap-4"><Submit pending={pending} className={submitClass}>{submit}</Submit>{footer}</div>
    </form>
  );
}
