"use client";
import Link from "next/link";
import { forgotAction, loginAction, registerAction, resetAction } from "@/app/actions";
import { ActionForm, Field } from "./form";

export const LoginForm = ({ next }: { next: string }) => <ActionForm action={loginAction} submit="Sign in">{(s) => <><input type="hidden" name="next" value={next} /><Field name="identifier" label="Email or phone number" state={s} required autoComplete="username" /><Field name="password" label="Password" type="password" state={s} required autoComplete="current-password" /><Link href="/forgot-password" className="link justify-self-start">Forgot your password?</Link></>}</ActionForm>;
export const RegisterForm = ({ next }: { next: string }) => <ActionForm action={registerAction} submit="Create account">{(s) => <><input type="hidden" name="next" value={next} /><Field name="full_name" label="Name" state={s} required autoComplete="name" /><Field name="phone" label="Mobile number" type="tel" state={s} required autoComplete="tel" /><Field name="email" label="Email" type="email" state={s} required autoComplete="email" /><Field name="password" label="Password" type="password" state={s} required autoComplete="new-password" hint="At least 8 characters" /></>}</ActionForm>;
export const ForgotForm = () => <ActionForm action={forgotAction} submit="Send reset link">{(s) => <Field name="email" label="Email" type="email" state={s} required autoComplete="email" />}</ActionForm>;
export const ResetForm = ({ token }: { token: string }) => <ActionForm action={resetAction} submit="Save new password">{(s) => <><input type="hidden" name="token" value={token} /><Field name="password" label="New password" type="password" state={s} required autoComplete="new-password" hint="At least 8 characters" /></>}</ActionForm>;
