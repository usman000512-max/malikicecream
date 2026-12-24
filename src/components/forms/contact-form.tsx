"use client";
import { contactAction } from "@/app/actions";
import { ActionForm, Field } from "./form";
export function ContactForm() {
  return (
    <ActionForm action={contactAction} submit="Send message" className="grid gap-5 sm:grid-cols-2 [&>:last-child]:sm:col-span-2 [&>[role]]:sm:col-span-2">
      {(s) => s.ok ? null : <>
        <Field name="name" label="Name" state={s} required autoComplete="name" />
        <Field name="email" label="Email" type="email" state={s} required autoComplete="email" />
        <Field name="phone" label="Phone" type="tel" state={s} autoComplete="tel" />
        <Field as="select" name="subject" label="Subject" state={s} defaultValue="An order">{["An order", "Ingredients or allergies", "Business or bulk order", "Something else"].map((o) => <option key={o}>{o}</option>)}</Field>
        <Field as="textarea" name="message" label="Message" state={s} required maxLength={2000} className="sm:col-span-2" />
        <div className="absolute -left-[999rem]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </>}
    </ActionForm>
  );
}
