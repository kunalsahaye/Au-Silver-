"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createCustomer, findCustomer, updateCustomer } from "@/lib/store";
import {
  accountsReady, checkPassword, clientIp, endCustomerSession, fakeCheck, forget, getCustomerRow, hashPassword, hit, limited,
  passwordProblem, safeNext, startCustomerSession,
} from "@/lib/customers";
import { indianMobile, validEmail, validPincode } from "@/lib/format";

export type FormState = { error?: string; ok?: string; email?: string; name?: string; phone?: string } | null;
const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").trim().slice(0, max);
const NOT_READY = "Accounts are not switched on yet. Please check out as a guest for now.";
const BUSY = "Too many tries. Please wait 15 minutes and try again.";

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const name = clean(fd.get("name"), 100), email = clean(fd.get("email"), 150).toLowerCase();
  const rawPhone = clean(fd.get("phone"), 40), phone = indianMobile(rawPhone);
  const password = String(fd.get("password") ?? "");
  const back = { email, name, phone: rawPhone };
  if (clean(fd.get("website"))) return { ok: "Thank you!" }; // bots fill the hidden field
  if (!accountsReady()) return { error: NOT_READY, ...back };
  const ip = await clientIp();
  if (limited(`signup:${ip}`)) return { error: BUSY, ...back };
  if (!name) return { error: "Please add your name.", ...back };
  if (!validEmail(email)) return { error: "Please check your email address.", ...back };
  if (!phone) return { error: "Please add a 10-digit Indian mobile number.", ...back };
  const weak = passwordProblem(password, email);
  if (weak) return { error: weak, ...back };
  hit(`signup:${ip}`, 8, 60);
  const made = await createCustomer({ email, name, phone: `+91 ${phone}`, password_hash: await hashPassword(password) });
  if (!made) return { error: "There's already an account with this email. Please sign in instead.", ...back };
  await startCustomerSession(made);
  redirect(safeNext(clean(fd.get("next"), 300)));
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = clean(fd.get("email"), 150).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!accountsReady()) return { error: NOT_READY, email };
  const ip = await clientIp();
  if (limited(`login:${ip}`) || limited(`login:${email}`)) return { error: BUSY, email };
  const row = email ? await findCustomer({ email }) : null;
  const ok = row ? await checkPassword(password, row.password_hash) : (await fakeCheck(password), false);
  if (!row || !ok) {
    // 5 wrong tries from one address, or 10 on one account, lock it for 15 minutes.
    hit(`login:${ip}`, 5, 15); hit(`login:${email}`, 10, 15);
    return { error: "That email and password don't match. Please try again.", email };
  }
  forget(`login:${ip}`); forget(`login:${email}`);
  await startCustomerSession(row);
  redirect(safeNext(clean(fd.get("next"), 300)));
}

export async function signOut() {
  await endCustomerSession();
  redirect("/");
}

export async function saveDetails(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getCustomerRow();
  if (!me) redirect("/account/login");
  const name = clean(fd.get("name"), 100);
  const rawPhone = clean(fd.get("phone"), 40), phone = indianMobile(rawPhone);
  const address = { line: clean(fd.get("address"), 300), city: clean(fd.get("city"), 80), state: clean(fd.get("state"), 60), pincode: clean(fd.get("pincode"), 10) };
  if (!name) return { error: "Please add your name." };
  if (!phone) return { error: "Please add a 10-digit Indian mobile number." };
  if (address.pincode && !validPincode(address.pincode)) return { error: "Please add a 6-digit pincode." };
  await updateCustomer(me.id, { name, phone: `+91 ${phone}`, address });
  revalidatePath("/account");
  return { ok: "Saved. We'll use these details to fill in checkout." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getCustomerRow();
  if (!me) redirect("/account/login");
  if (limited(`pw:${me.id}`)) return { error: BUSY };
  const now = String(fd.get("current") ?? ""), next = String(fd.get("password") ?? "");
  if (!(await checkPassword(now, me.password_hash))) { hit(`pw:${me.id}`, 5, 15); return { error: "Your current password isn't right." }; }
  const weak = passwordProblem(next, me.email);
  if (weak) return { error: weak };
  const password_hash = await hashPassword(next);
  await updateCustomer(me.id, { password_hash });
  // Signs out other devices (their cookies were signed with the old password) and keeps this one signed in.
  await startCustomerSession({ ...me, password_hash });
  return { ok: "Password changed. Other devices have been signed out." };
}
