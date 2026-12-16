"use client";

/**
 * Sign-in for the kids' app. It uses the platform's own Supabase project (the
 * same accounts as the website): email + password, Google, X and phone (SMS
 * code). A provider only works once it is switched on in the Supabase
 * dashboard; until then the call fails and we say so in plain Arabic.
 */
import { useEffect, useState } from "react";
import { arabicError, db, saveAccount, signIn, signOut, signUp, resetPassword, useSession, SUPABASE, type AccountKind } from "@/lib/creative/api";

export { signIn, signOut, signUp, resetPassword, useSession };

export type Social = "google" | "x";

type Providers = { loaded: boolean; google: boolean; x: boolean; phone: boolean };
let cached: Providers | undefined;

/** Which sign-in methods are switched on in Supabase right now (so we never send a child-safe page to a JSON error). */
export function useProviders(): Providers {
  const [v, setV] = useState<Providers>(cached ?? { loaded: false, google: false, x: false, phone: false });
  useEffect(() => {
    if (cached) return;
    let live = true;
    fetch(`${SUPABASE.URL}/auth/v1/settings`, { headers: { apikey: SUPABASE.KEY } })
      .then((r) => r.json())
      .then((d: { external?: Record<string, boolean> }) => {
        const e = d.external ?? {};
        cached = { loaded: true, google: !!e.google, x: !!(e.x ?? e.twitter), phone: !!e.phone };
        if (live) setV(cached);
      })
      .catch(() => live && setV({ loaded: true, google: false, x: false, phone: true }));
    return () => {
      live = false;
    };
  }, []);
  return v;
}

const EXTRA: [RegExp, string][] = [
  [/provider is not enabled|Unsupported provider|validation_failed.*provider/i, "هذه الطريقة غير مفعّلة بعد. استخدم البريد الإلكتروني الآن."],
  [/sms provider|Unable to get SMS|phone.*(disabled|not enabled)|Phone logins are disabled/i, "الدخول برقم الجوال غير مفعّل بعد. استخدم البريد الإلكتروني الآن."],
  [/Invalid phone|phone.*invalid|phone number/i, "رقم الجوال غير صحيح. اكتبه مع مفتاح الدولة."],
  [/Token has expired or is invalid|otp.*(expired|invalid)/i, "الرمز غير صحيح أو انتهت صلاحيته."],
];
export function authError(e: unknown) {
  const msg = typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e);
  for (const [re, ar] of EXTRA) if (re.test(msg)) return ar;
  return arabicError(e);
}

export async function signInWithSocial(provider: Social) {
  const redirectTo = `${window.location.origin}/app/account`;
  const r = await db().auth.signInWithOAuth({ provider: provider === "x" ? "twitter" : provider, options: { redirectTo } });
  if (r.error) throw r.error;
}

/** Saudi mobile numbers may be typed as 05xxxxxxxx; everything is sent as +<country><number>. */
export function toE164(raw: string) {
  const d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  if (d.startsWith("00")) return `+${d.slice(2)}`;
  if (d.startsWith("05") && d.length === 10) return `+966${d.slice(1)}`;
  if (d.startsWith("5") && d.length === 9) return `+966${d}`;
  return `+${d}`;
}

export async function sendPhoneCode(phone: string) {
  const r = await db().auth.signInWithOtp({ phone: toE164(phone) });
  if (r.error) throw r.error;
}
export async function verifyPhoneCode(phone: string, token: string) {
  const r = await db().auth.verifyOtp({ phone: toE164(phone), token, type: "sms" });
  if (r.error) throw r.error;
}

export type NewAccount = { kind: AccountKind; fullName: string; org: string; phone: string; email: string; password: string };

/** Creates a parent/individual or institution account with the contact details. */
export async function signUpFull(a: NewAccount) {
  const phone = a.phone.trim() ? toE164(a.phone) : "";
  const redirect = `${window.location.origin}/app/account`;
  const r = await db().auth.signUp({
    email: a.email,
    password: a.password,
    options: { data: { full_name: a.fullName, phone, account_kind: a.kind, org_name: a.org || null }, emailRedirectTo: redirect },
  });
  if (r.error) throw r.error;
  if (r.data.session && r.data.user) {
    try {
      await saveAccount({ id: r.data.user.id, kind: a.kind, display_name: a.fullName, org_name: a.org || null, city: null });
    } catch {
      /* the profile row can be completed later from the website account page */
    }
  }
  return { needsConfirm: !r.data.session };
}
