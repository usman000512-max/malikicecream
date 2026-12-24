"use client";
import { saveProfileAction } from "@/app/actions";
import { ActionForm, Field } from "./form";
export const ProfileForm = ({ name, phone, email }: { name: string; phone: string; email: string }) => <ActionForm action={saveProfileAction} submit="Save details">{(s) => <><Field name="full_name" label="Name" state={s} defaultValue={name} required autoComplete="name" /><Field name="phone" label="Mobile number" type="tel" state={s} defaultValue={phone} required autoComplete="tel" /><div><p className="label">Email</p><p>{email}</p></div></>}</ActionForm>;
