"use client";
import { useState } from "react";
import { changePasswordAction, deleteAccountAction } from "@/app/actions";
import { Dialog } from "@/components/ui/dialog";
import { ActionForm, Field } from "./form";
export const PasswordForm = () => <ActionForm action={changePasswordAction} submit="Change password">{(s) => <><Field name="current" label="Current password" type="password" state={s} required autoComplete="current-password" /><Field name="password" label="New password" type="password" state={s} required autoComplete="new-password" hint="At least 8 characters" /></>}</ActionForm>;
export function CloseAccount() {
  const [open, setOpen] = useState(false);
  return <><button type="button" className="btn btn-line text-bad" onClick={() => setOpen(true)}>Close my account</button><Dialog open={open} onClose={() => setOpen(false)} title="Close your account?" className="!max-w-lg"><div className="overflow-y-auto px-6 pb-7"><p className="mb-5">This deletes your profile, saved addresses, wishlist and reviews for good. We keep past orders for our accounts.</p><ActionForm action={deleteAccountAction} submit="Close account" submitClass="bg-bad text-white">{(s) => <Field name="current" label="Your password" type="password" state={s} required autoComplete="current-password" />}</ActionForm></div></Dialog></>;
}
