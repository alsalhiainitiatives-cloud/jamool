"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { authError, resetPassword, sendPhoneCode, signIn, signInWithSocial, signOut, signUpFull, useSession, verifyPhoneCode, useProviders, type Social } from "@/lib/app-auth";
import { KI } from "./KIcons";

type Mode = "in" | "up" | "reset";
type Way = "email" | "phone";

const GoogleG = () => (
  <svg viewBox="0 0 48 48" width="26" height="26" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36a12 12 0 1 1 0-24c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4a20 20 0 1 0 19.6 16.1z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
  </svg>
);
const XMark = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
    <path fill="currentColor" d="M18.2 2.3h3.3l-7.2 8.3 8.5 11.2h-6.6l-5.2-6.8-6 6.8H1.7l7.7-8.8L1.3 2.3H8l4.7 6.2zm-1.2 17.5h1.8L7 4.2H5.1z" />
  </svg>
);
const PhoneMark = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
    <path d="M10.5 18.5h3" />
  </svg>
);

/** Sign in / create an account for grown-ups; children explore without one. */
export function AccountScreen() {
  const session = useSession();
  const prov = useProviders();
  const [mode, setMode] = useState<Mode>("in");
  const [way, setWay] = useState<Way>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [who, setWho] = useState<"family" | "single" | "school">("family");
  const kind: "parent" | "school" = who === "school" ? "school" : "parent";
  const [org, setOrg] = useState("");
  const [again, setAgain] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [show, setShow] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const run = async (fn: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMsg(undefined);
    try {
      await fn();
    } catch (e) {
      setMsg({ ok: false, text: authError(e) });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const social = (p: Social) =>
    run(async () => {
      const on = p === "google" ? prov.google : prov.x;
      if (prov.loaded && !on) {
        setMsg({ ok: false, text: `الدخول بحساب ${p === "google" ? "Google" : "X"} غير متاح حاليًا. استخدم البريد الإلكتروني أو رقم الجوال.` });
        return;
      }
      await signInWithSocial(p);
    });
  const submitEmail = () =>
    run(async () => {
      if (mode === "in") await signIn(email.trim(), password);
      else if (mode === "up") {
        if (name.trim().length < 2) return setMsg({ ok: false, text: "أدخل الاسم الكامل." });
        if (kind === "school" && org.trim().length < 2) return setMsg({ ok: false, text: "أدخل اسم المؤسسة التعليمية." });
        if (password.length < 8) return setMsg({ ok: false, text: "كلمة المرور ٨ خانات على الأقل." });
        if (password !== again) return setMsg({ ok: false, text: "كلمتا المرور غير متطابقتين." });
        if (!accepted) return setMsg({ ok: false, text: "وافق على الشروط وسياسة الخصوصية للمتابعة." });
        const r = await signUpFull({ kind, fullName: name.trim(), org: org.trim(), phone, email: email.trim(), password });
        if (r.needsConfirm) setMsg({ ok: true, text: "تحقّق من بريدك بحثًا عن رسالة تأكيد الحساب، ثم عد لتسجيل الدخول." });
      } else {
        await resetPassword(email.trim());
        setMsg({ ok: true, text: "إذا كان البريد مرتبطًا بحساب، ستصلك رسالة لاستعادة كلمة المرور." });
      }
    });
  const submitPhone = () =>
    run(async () => {
      if (!sent) {
        await sendPhoneCode(phone);
        setSent(true);
        setMsg({ ok: true, text: "أرسلنا رمز التحقق برسالة نصية." });
      } else {
        await verifyPhoneCode(phone, code.trim());
      }
    });

  const back = (
    <Link href="/app/me" className="k-roundx" aria-label="رجوع">›</Link>
  );

  if (session) {
    const label = session.user.user_metadata?.full_name || session.user.email || session.user.phone || "حسابي";
    return (
      <div className="k-screen k-auth">
        <header className="k-authhead">
          <div className="k-stars-bg" aria-hidden />
          {back}
          <h1>حسابي</h1>
        </header>
        <div className="k-authcard center">
          <span className="av">{String(label).trim().charAt(0).toUpperCase()}</span>
          <h2>{label}</h2>
          <p className="muted">{session.user.email || session.user.phone}</p>
          <p className="note"><KI id="shield" size={30} /> تقدّم الطفل محفوظ على هذا الجهاز، والحساب لوليّ الأمر.</p>
          <Link href="/app/parents" className="k-authbtn plain">ركن أولياء الأمور</Link>
          <button className="k-authbtn out" disabled={busy} onClick={() => run(signOut)}>تسجيل الخروج</button>
        </div>
      </div>
    );
  }

  const up = mode === "up";

  return (
    <div className="k-screen k-auth">
      <header className="k-authtop">
        {back}
<div className="art" aria-hidden>
          {([["family", "/assets/illustrations/family.webp", "#f8ae35"], ["single", "/assets/illustrations/child.webp", "#fef7ec"], ["school", "/assets/illustrations/school.webp", "#fef1e2"]] as const).map(([k, src, bg]) => (
            <span key={k} className={who === k ? "on" : ""} style={{ background: bg }}>
              <Image src={src} alt="" fill sizes="440px" priority={k === "family"} />
            </span>
          ))}
        </div>
        {up ? (
          <div className="who" role="group" aria-label="نوع الحساب">
            {([["family", "أسرة", "home"], ["single", "فرد", "smile"], ["school", "مؤسسة", "book"]] as const).map(([k, label, icon]) => (
              <button key={k} type="button" aria-pressed={who === k} onClick={() => setWho(k)}>
                <KI id={icon} size={30} on={who === k} />
                {label}
              </button>
            ))}
          </div>
        ) : null}
        <h1>{mode === "in" ? "أهلًا بعودتك" : up ? (who === "school" ? "حساب لمؤسستك التعليمية" : who === "single" ? "حساب لك" : "حساب لأسرتك") : "استعادة الحساب"}</h1>
        <p>{mode === "in" ? "سجّل دخولك لمتابعة رحلة جمّول" : up ? "للأسرة أو للمؤسسة التعليمية" : "سنرسل لك رابطًا لاستعادة كلمة المرور"}</p>
      </header>

      <div className="k-authcard">

        {mode !== "reset" ? (
          <div className="seg" role="group" aria-label="نوع العملية">
            <button aria-pressed={mode === "in"} onClick={() => { setMode("in"); setMsg(undefined); }}>دخول</button>
            <button aria-pressed={up} onClick={() => { setMode("up"); setMsg(undefined); }}>حساب جديد</button>
          </div>
        ) : null}

        {mode !== "reset" ? (
          <div className="social">
            <button className="g" disabled={busy} onClick={() => social("google")}><GoogleG />المتابعة بحساب Google</button>
            <button className="x" disabled={busy} onClick={() => social("x")}><XMark />المتابعة بحساب X</button>
            <button className="p" aria-pressed={way === "phone"} disabled={busy} onClick={() => { setWay(way === "phone" ? "email" : "phone"); setMsg(undefined); }}>
              <PhoneMark />
              {way === "phone" ? "العودة إلى البريد الإلكتروني" : "المتابعة برقم الجوال"}
            </button>
            <div className="or"><span>{way === "phone" ? "برقم الجوال" : "أو بالبريد الإلكتروني"}</span></div>
          </div>
        ) : null}

        {way === "phone" && mode !== "reset" ? (
          <form className="form" onSubmit={(e) => { e.preventDefault(); void submitPhone(); }} aria-busy={busy}>
            <label>
              <span>رقم الجوال</span>
              <input dir="ltr" inputMode="tel" autoComplete="tel" placeholder="05xxxxxxxx" value={phone} onChange={(e) => { setPhone(e.target.value); setSent(false); }} required />
            </label>
            {sent ? (
              <label>
                <span>رمز التحقق</span>
                <input dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="••••••" value={code} onChange={(e) => setCode(e.target.value)} required />
              </label>
            ) : null}
            {msg ? <p className="msg" data-ok={msg.ok} role={msg.ok ? "status" : "alert"}>{msg.text}</p> : null}
            <button className="k-authbtn" type="submit" disabled={busy}>{busy ? "لحظة…" : sent ? "تأكيد الرمز" : "أرسل رمز التحقق"}</button>
          </form>
        ) : (
          <form className="form" onSubmit={(e) => { e.preventDefault(); void submitEmail(); }} aria-busy={busy}>
            {up ? (
              <label>
                <span>الاسم الكامل</span>
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" minLength={2} maxLength={100} required />
              </label>
            ) : null}
            {up && kind === "school" ? (
              <label>
                <span>اسم المؤسسة التعليمية</span>
                <input value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" maxLength={120} required />
              </label>
            ) : null}
            {up ? (
              <label>
                <span>رقم الجوال</span>
                <input dir="ltr" inputMode="tel" autoComplete="tel" placeholder="05xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </label>
            ) : null}
            <label>
              <span>البريد الإلكتروني</span>
              <input dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
            </label>
            {mode !== "reset" ? (
              <label>
                <span>كلمة المرور</span>
                <div className="pw">
                  <input dir="ltr" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={up ? "new-password" : "current-password"} minLength={up ? 8 : undefined} required />
                  <button type="button" onClick={() => setShow(!show)}>{show ? "إخفاء" : "إظهار"}</button>
                </div>
                {up ? <small>٨ خانات على الأقل.</small> : null}
              </label>
            ) : null}
            {up ? (
              <label>
                <span>تأكيد كلمة المرور</span>
                <input dir="ltr" type={show ? "text" : "password"} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" required />
              </label>
            ) : null}
            {up ? (
              <label className="consent">
                <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
                <span>أؤكّد أنني ولي أمر أو ممثّل جهة تعليمية، وأوافق على <Link href="/app/terms">شروط الاستخدام</Link> و<Link href="/app/privacy">سياسة الخصوصية</Link>.</span>
              </label>
            ) : null}
            {msg ? <p className="msg" data-ok={msg.ok} role={msg.ok ? "status" : "alert"}>{msg.text}</p> : null}
            {up ? <p className="free">لا يلزم اشتراك مدفوع، تبدأ بالمزايا المجانية.</p> : null}
            <button className="k-authbtn" type="submit" disabled={busy}>{busy ? "لحظة…" : mode === "in" ? "تسجيل الدخول" : up ? "إنشاء الحساب" : "أرسل رابط الاستعادة"}</button>
            {mode === "in" ? <button type="button" className="link" onClick={() => { setMode("reset"); setMsg(undefined); }}>نسيت كلمة المرور؟</button> : null}
            {mode === "reset" ? <button type="button" className="link" onClick={() => { setMode("in"); setMsg(undefined); }}>العودة لتسجيل الدخول</button> : null}
          </form>
        )}
        <p className="guest">يمكن للطفل الاستكشاف دون حساب مستقل. <Link href="/app">تصفّح كزائر</Link></p>
      </div>
    </div>
  );
}
