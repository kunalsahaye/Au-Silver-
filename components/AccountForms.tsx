"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { changePassword, saveDetails, signIn, signUp, type FormState } from "@/app/account-actions";
import { STATES } from "@/lib/states";
import type { Account } from "@/lib/types";

const PHONE = "^(\\+?91\\s?|0)?[6-9][0-9]{4}\\s?[0-9]{5}$";

function Field({ label, hint, children }: { label: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <span className="mb-1.5 flex items-baseline justify-between gap-3"><span className="tracking-[0.04em] opacity-70">{label}</span>{hint && <span className="opacity-60">{hint}</span>}</span>
      {children}
    </label>
  );
}

/** Password box with a Show / Hide switch, so people can check what they typed. */
function Password({ name, auto, label, hint }: { name: string; auto: string; label: string; hint?: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <span className="relative block">
        <input name={name} type={show ? "text" : "password"} autoComplete={auto} required minLength={name === "current" ? 1 : 8} maxLength={200} className="field pr-16" />
        <button type="button" onClick={() => setShow((v) => !v)} aria-pressed={show} aria-label={show ? "Hide password" : "Show password"}
          className="u-line absolute top-1/2 right-4 -translate-y-1/2 text-[10px] tracking-[0.16em] uppercase opacity-60 hover:opacity-100">{show ? "Hide" : "Show"}</button>
      </span>
    </Field>
  );
}

function Submit({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} aria-busy={pending} className="btn btn-dark w-full disabled:opacity-60">
      {pending ? busy : <>{label} <span aria-hidden className="arrow">→</span></>}
    </button>
  );
}

function Message({ state }: { state: FormState }) {
  if (state?.error) return <p role="alert" className="fade-up text-sm text-[#9a3b2f]">{state.error}</p>;
  if (state?.ok) return <p role="status" className="fade-up text-sm text-[#2f6b45]">{state.ok}</p>;
  return null;
}

/** Sign in or create an account. `next` is where to go afterwards (for example back to checkout). */
export function AuthForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const [state, action] = useActionState(mode === "signin" ? signIn : signUp, null);
  const q = next && next !== "/account" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Message state={state} />
      {mode === "signup" && (
        <Field label="Your name"><input name="name" autoComplete="name" required maxLength={100} defaultValue={state?.name} className="field" /></Field>
      )}
      <Field label="Email"><input name="email" type="email" autoComplete="email" required maxLength={150} defaultValue={state?.email} className="field" /></Field>
      {mode === "signup" && (
        <Field label="Mobile number" hint="10 digits, for delivery updates">
          <span className="relative block">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm opacity-50">+91</span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required defaultValue={state?.phone} pattern={PHONE} title="A 10-digit Indian mobile number" className="field" style={{ paddingLeft: "3.25rem" }} />
          </span>
        </Field>
      )}
      {mode === "signin"
        ? <Password name="password" auto="current-password" label="Password" />
        : <Password name="password" auto="new-password" label="Choose a password" hint="8 or more characters" />}
      {mode === "signup" && <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />}
      <div className="pt-2"><Submit label={mode === "signin" ? "Sign in" : "Create account"} busy={mode === "signin" ? "Signing in…" : "Creating your account…"} /></div>
      <p className="pt-2 text-center text-xs opacity-70">
        {mode === "signin"
          ? <>New to us? <Link href={`/account/signup${q}`} className="u-line u-line-on">Create an account</Link></>
          : <>Already have an account? <Link href={`/account/login${q}`} className="u-line u-line-on">Sign in</Link></>}
      </p>
    </form>
  );
}

export function DetailsForm({ me }: { me: Account }) {
  const [state, action] = useActionState(saveDetails, null);
  const a = me.address;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Full name"><input name="name" autoComplete="name" required maxLength={100} defaultValue={me.name} className="field" /></Field>
        <Field label="Mobile number" hint="10 digits"><input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" defaultValue={me.phone.replace(/^\+91\s?/, "")} required pattern={PHONE} title="A 10-digit Indian mobile number" className="field" /></Field>
      </div>
      <Field label="Email" hint="used to sign in"><input value={me.email} readOnly aria-readonly className="field opacity-60" /></Field>
      <Field label="House, street and area"><textarea name="address" rows={2} autoComplete="street-address" maxLength={300} defaultValue={a.line} className="field" /></Field>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Field label="City"><input name="city" autoComplete="address-level2" maxLength={80} defaultValue={a.city} className="field" /></Field>
        <Field label="Pincode"><input name="pincode" inputMode="numeric" autoComplete="postal-code" pattern="^[1-9][0-9]{5}$" maxLength={6} title="A 6-digit pincode" defaultValue={a.pincode} className="field" /></Field>
        <div className="col-span-2 md:col-span-1">
          <Field label="State"><select name="state" autoComplete="address-level1" defaultValue={a.state} className="field"><option value="">Choose your state</option>{STATES.map((x) => <option key={x}>{x}</option>)}</select></Field>
        </div>
      </div>
      <Message state={state} />
      <div className="md:w-64"><Submit label="Save details" busy="Saving…" /></div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} className="space-y-4 md:max-w-md">
      <Password name="current" auto="current-password" label="Current password" />
      <Password name="password" auto="new-password" label="New password" hint="8 or more characters" />
      <Message state={state} />
      <div className="md:w-64"><Submit label="Change password" busy="Changing…" /></div>
    </form>
  );
}
