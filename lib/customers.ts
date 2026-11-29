import "server-only";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { secret } from "./auth";
import { findCustomer } from "./store";
import type { Account, AccountRow } from "./types";

/*
 * Shopper accounts. Separate from the admin login: a different cookie, and a signature that also
 * covers part of the password hash, so changing the password signs out every other device.
 */
const isProd = process.env.NODE_ENV === "production";
const COOKIE = "account";
const DAYS = 30;
const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer, len: number, opts: crypto.ScryptOptions) => Promise<Buffer>;
const OPTS: crypto.ScryptOptions = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw.normalize("NFKC"), salt, 64, OPTS);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
export async function checkPassword(pw: string, stored: string): Promise<boolean> {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64");
  const got = await scrypt(pw.normalize("NFKC"), Buffer.from(salt, "base64"), want.length, OPTS);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
/** Same work as a real check, so "no such email" takes as long as "wrong password". */
let dummy: Promise<string> | null = null;
export async function fakeCheck(pw: string) { dummy ??= hashPassword("not-a-real-password"); await checkPassword(pw, await dummy); }

/** Rules for a new password, in plain words ("" when fine). */
export function passwordProblem(pw: string, email = ""): string {
  if (pw.length < 8) return "Please use at least 8 characters for your password.";
  if (pw.length > 200) return "That password is too long.";
  if (email && pw.toLowerCase() === email.toLowerCase()) return "Please choose a password that isn't your email.";
  if (/^(.)\1+$/.test(pw) || /^(12345678|password|qwerty)/i.test(pw)) return "That password is too easy to guess. Please choose another.";
  return "";
}

const sign = (v: string, key: string) => crypto.createHmac("sha256", key).update(v).digest("base64url");
const payload = (id: string, exp: number, hash: string) => `customer|${id}|${exp}|${hash.slice(-16)}`;

export const accountsReady = () => Boolean(secret());

export async function startCustomerSession(c: AccountRow) {
  const key = secret();
  if (!key) return;
  const exp = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${c.id}.${exp}.${sign(payload(c.id, exp, c.password_hash), key)}`, {
    httpOnly: true, sameSite: "lax", secure: isProd, path: "/", maxAge: DAYS * 86400,
  });
}
export async function endCustomerSession() { (await cookies()).delete(COOKIE); }

/** The signed-in shopper, or null. Never includes the password hash. */
export async function getCustomer(): Promise<Account | null> {
  const row = await getCustomerRow();
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name, phone: row.phone, address: row.address, created_at: row.created_at };
}
export async function getCustomerRow(): Promise<AccountRow | null> {
  const key = secret();
  const v = (await cookies()).get(COOKIE)?.value;
  if (!key || !v) return null;
  const [id, exp, sig] = v.split(".");
  if (!id || !exp || !sig || !(Date.now() < Number(exp))) return null;
  let row: AccountRow | null = null;
  try { row = await findCustomer({ id }); } catch { return null; }
  if (!row) return null;
  const want = sign(payload(id, Number(exp), row.password_hash), key);
  const a = Buffer.from(sig), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? row : null;
}

/* Slows down password guessing and sign-up spam (per server instance, like the admin login). */
const buckets = new Map<string, { n: number; first: number; until: number }>();
export async function clientIp() { return ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim(); }
/** True while this key is locked out. */
export function limited(key: string) { const t = buckets.get(key); return Boolean(t && t.until > Date.now()); }
/** Counts one try; after `max` tries within `mins` minutes the key is locked for `mins` minutes. */
export function hit(key: string, max: number, mins: number) {
  const t = buckets.get(key);
  const fresh = !t || Date.now() - t.first > mins * 60_000;
  const n = (fresh ? 0 : t.n) + 1;
  buckets.set(key, { n, first: fresh ? Date.now() : t.first, until: n >= max ? Date.now() + mins * 60_000 : 0 });
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.until < Date.now() && Date.now() - b.first > 3600_000) buckets.delete(k);
}
export const forget = (key: string) => { buckets.delete(key); };

/** Only paths on this shop, so a link can't send someone off to another site after signing in. */
export const safeNext = (v: string) => (/^\/(?![/\\])\S*$/.test(v) && !v.startsWith("/admin") ? v : "/account");
