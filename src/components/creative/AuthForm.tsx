"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { illustrations } from "@/lib/brand-assets";
import { WorldIcon } from "@/components/ui/WorldIcon";
import { arabicError, resetPassword, signIn, signUp } from "@/lib/creative/api";
import "./auth-form.css";

type Mode = "in" | "up" | "reset";

const copy = {
  in: { title: "أهلًا بعودتك!", action: "تسجيل الدخول" },
  up: { title: "أنشئ حسابك في جمّول", action: "إنشاء الحساب" },
  reset: { title: "استعادة كلمة المرور", action: "أرسل رابط الاستعادة" },
} satisfies Record<Mode, { title: string; action: string }>;

export function AuthForm() {
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  function changeMode(next: Mode) {
    if (submitting.current || next === mode) return;
    setMode(next);
    setPassword("");
    setShowPassword(false);
    setAccepted(false);
    setMessage(undefined);
  }

  async function submit() {
    if (submitting.current || (mode === "up" && !accepted)) return;
    submitting.current = true;
    setBusy(true);
    setMessage(undefined);

    try {
      if (mode === "in") {
        await signIn(email.trim(), password);
      } else if (mode === "up") {
        if (name.trim().length < 2) {
          setMessage({ ok: false, text: "أدخل اسم صاحب الحساب." });
          return;
        }
        const result = await signUp(email.trim(), password, name.trim());
        setPassword("");
        setShowPassword(false);
        if (result.needsConfirm) {
          setMessage({ ok: true, text: "تحقّق من بريدك بحثًا عن رسالة تأكيد الحساب، ثم عد لتسجيل الدخول." });
        }
      } else {
        await resetPassword(email.trim());
        setMessage({ ok: true, text: "إذا كان البريد مرتبطًا بحساب، ستصلك رسالة لاستعادة كلمة المرور." });
      }
    } catch (error) {
      setMessage({ ok: false, text: arabicError(error) });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const registering = mode === "up";
  return (
    <div className="auth-layout">
      <aside className="auth-welcome">
        <div className="auth-welcome-copy">
          <p>لأولياء الأمور والجهات التعليمية</p>
          <h2>مغامراتهم تبدأ معك</h2>
          <Link href="/room">استكشف غرفة الطفل <WorldIcon name="forward" size={17} /></Link>
        </div>
        <WorldIcon name="sparkle" size={42} className="auth-spark auth-spark-top" />
        <WorldIcon name="star" size={29} className="auth-spark auth-spark-bottom" />
        <Image
          src={illustrations.friendsGroup.src}
          width={illustrations.friendsGroup.width}
          height={illustrations.friendsGroup.height}
          alt="جمّول وثعلوب وزيزو ونور ومها"
          className="auth-friends"
          sizes="(max-width: 700px) 45vw, 28rem"
          priority
        />
      </aside>

      <section className="auth-panel" aria-labelledby="auth-title">
        {mode !== "reset" && <div className="auth-switch" role="group" aria-label="نوع العملية">
          <button type="button" aria-pressed={mode === "in"} disabled={busy} onClick={() => changeMode("in")}>تسجيل الدخول</button>
          <button type="button" aria-pressed={registering} disabled={busy} onClick={() => changeMode("up")}>حساب جديد</button>
        </div>}
        <h1 id="auth-title">{copy[mode].title}</h1>
        <p className="auth-lead">{mode === "reset" ? "اكتب بريدك لإرسال رابط الاستعادة." : "استخدم بريد وليّ الأمر أو ممثّل الجهة التعليمية."}</p>

        <form className="auth-form" onSubmit={(event) => { event.preventDefault(); void submit(); }} aria-busy={busy}>
          {registering && <label className="auth-field">
            <span>اسم صاحب الحساب</span>
            <input name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={100} required />
          </label>}
          <label className="auth-field">
            <span>البريد الإلكتروني</span>
            <input name="email" type="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required />
          </label>
          {mode !== "reset" && <div className="auth-field">
            <label htmlFor="auth-password">كلمة المرور</label>
            <div className="auth-password">
              <input id="auth-password" name="password" type={showPassword ? "text" : "password"} dir="ltr" value={password}
                onChange={(event) => setPassword(event.target.value)} autoComplete={registering ? "new-password" : "current-password"}
                aria-describedby={registering ? "auth-password-help" : undefined} minLength={registering ? 8 : undefined} required />
              <button type="button" aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "إخفاء" : "إظهار"}</button>
            </div>
            {registering && <small id="auth-password-help">٨ أحرف على الأقل.</small>}
          </div>}
          {registering && <div className="auth-consent">
            <label><input type="checkbox" required checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
              <span>أؤكّد أنني وليّ أمر أو ممثّل جهة تعليمية، وأوافق على الشروط وسياسة الخصوصية.</span>
            </label>
            <p><Link href="/terms">شروط الاستخدام</Link> · <Link href="/privacy">سياسة الخصوصية</Link></p>
          </div>}
          {message && <p className="auth-message" data-ok={message.ok} role={message.ok ? "status" : "alert"}>{message.text}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "لحظة…" : copy[mode].action}<WorldIcon name="forward" size={19} /></button>
          {!registering && <button className="auth-secondary" type="button" disabled={busy} onClick={() => changeMode(mode === "in" ? "reset" : "in")}>{mode === "in" ? "نسيت كلمة المرور؟" : "العودة لتسجيل الدخول"}</button>}
        </form>
        {mode !== "reset" && <SocialOptions />}
        <p className="auth-note"><WorldIcon name="lock" size={19} /> يمكن للطفل استكشاف جمّول دون حساب مستقل.</p>
      </section>
    </div>
  );
}

const socialProviders = [
  { name: "Google", brand: "google", mark: "G" },
  { name: "فيسبوك", brand: "facebook", mark: "f" },
  { name: "X", brand: "x", mark: "𝕏" },
] as const;

function SocialOptions() {
  return (
    <div className="auth-social">
      <p id="auth-social-title">خيارات تسجيل إضافية</p>
      <div className="auth-social-options" role="group" aria-labelledby="auth-social-title" aria-describedby="auth-social-status">
        {socialProviders.map(({ name, brand, mark }) => (
          <button key={brand} type="button" disabled aria-label={`التسجيل عبر ${name}`}>
            <span className="auth-social-mark" data-brand={brand} aria-hidden="true">{mark}</span>
            <bdi>{name}</bdi>
          </button>
        ))}
      </div>
      <p id="auth-social-status">غير متاحة حاليًا</p>
    </div>
  );
}
