"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  addChild,
  arabicError,
  getAccount,
  getRoles,
  listChildren,
  myEntries,
  removeChild,
  resetPassword,
  saveAccount,
  signIn,
  signOut,
  signUp,
  updatePassword,
  db,
  useSession,
  withdrawEntry,
  type Account,
  type AccountKind,
  type Child,
  type MyEntry,
  type StaffRole,
} from "@/lib/creative/api";
import { ChildAvatar, KindArt, Panel, Spinner, ar, avatars, fmtDate } from "./ui";

const KINDS: { id: AccountKind; label: string; hint: string }[] = [
  { id: "parent", label: "ولي أمر", hint: "لأطفالي" },
  { id: "school", label: "مدرسة", hint: "لطلاب المدرسة" },
  { id: "kindergarten", label: "روضة", hint: "لأطفال الروضة" },
];
const STATUS: Record<MyEntry["status"], string> = { pending: "قيد المراجعة", approved: "معروض في المعرض", rejected: "لم يُقبل", withdrawn: "مسحوب" };

export function AccountView() {
  const session = useSession();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const uid = session?.user.id;
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [kids, setKids] = useState<Child[]>([]);
  const [entries, setEntries] = useState<MyEntry[]>([]);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    const { data } = db().auth.onAuthStateChange((e) => e === "PASSWORD_RECOVERY" && setRecovery(true));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = async (id: string) => {
    const a = await getAccount(id);
    setAccount(a);
    if (a) {
      const [k, e, r] = await Promise.all([listChildren(id), myEntries(id), getRoles(id)]);
      setKids(k);
      setEntries(e);
      setRoles(r);
    }
  };
  useEffect(() => {
    if (uid) load(uid).catch(() => setAccount(null));
    else setAccount(undefined);
  }, [uid]);

  if (session === undefined) return <Spinner />;
  if (!session) return <AuthForm />;
  if (recovery) return <NewPassword onDone={() => setRecovery(false)} />;
  if (account === undefined) return <Spinner />;
  if (!account)
    return (
      <ProfileForm
        uid={session.user.id}
        email={session.user.email ?? ""}
        initialName={(session.user.user_metadata?.full_name as string) ?? ""}
        onSaved={async () => {
          await load(session.user.id);
          if (next?.startsWith("/")) router.push(next);
        }}
      />
    );

  return (
    <div className="cc grid gap-6">
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{KINDS.find((k) => k.id === account.kind)?.label}</p>
          <h1 className="text-3xl">أهلًا {account.display_name}</h1>
          <p className="font-bold text-ink-soft">
            {account.org_name ? `${account.org_name}، ` : ""}
            {session.user.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {roles.length ? (
            <Button href="/competitions/creative/review" variant="navy" size="sm">
              لوحة الفريق ({roles.includes("admin") ? "مدير" : roles.includes("reviewer") ? "مراجع" : "محكّم"})
            </Button>
          ) : null}
          {roles.includes("admin") && <Button href="/ai/requests" variant="navy" size="sm">طلبات الحكايات</Button>}
          <Button href="/competitions/creative" size="sm">
            المسابقات
          </Button>
          <Button variant="soft" size="sm" onClick={() => signOut()}>
            خروج
          </Button>
        </div>
      </Panel>
      {next?.startsWith("/") ? (
        <p className="cc-ok">
          حسابك جاهز.{" "}
          <Link href={next} className="cc-link">
            أكمل المشاركة
          </Link>
        </p>
      ) : null}

      <Kids uid={account.id} kids={kids} setKids={setKids} kind={account.kind} />

      <Panel>
        <h2 className="text-2xl">أعمال {account.kind === "parent" ? "أطفالي" : "الطلاب"}</h2>
        {entries.length ? (
          <ul className="mt-4 grid gap-3">
            {entries.map((e) => {
              const ch = kids.find((k) => k.id === e.child_id);
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#fff8ea] p-3">
                  {e.competition ? <KindArt kind={e.competition.kind} size={46} /> : null}
                  <div className="min-w-0 flex-1">
                    <b className="font-display text-lg text-navy">{e.title}</b>
                    <p className="text-sm font-bold text-ink-soft">
                      {ch?.first_name}، {e.competition?.title}، {fmtDate(e.created_at)}
                    </p>
                    {e.status === "rejected" && e.review_note ? <p className="mt-1 text-sm font-bold text-[#b3261e]">ملاحظة الفريق: {e.review_note}</p> : null}
                  </div>
                  <span className={cn("cc-status", `is-${e.status}`)}>{STATUS[e.status]}</span>
                  {e.competition ? (
                    <Link href={`/competitions/creative/${e.competition.slug}`} className="cc-link text-sm">
                      المسابقة
                    </Link>
                  ) : null}
                  {e.status === "pending" ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        if (!confirm("سحب هذه المشاركة؟")) return;
                        await withdrawEntry(e.id);
                        setEntries(await myEntries(account.id));
                      }}
                    >
                      سحب
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 font-bold text-ink-soft">
            لا توجد مشاركات بعد.{" "}
            <Link href="/competitions/creative" className="cc-link">
              اختر مسابقة
            </Link>
          </p>
        )}
      </Panel>
    </div>
  );
}

function Kids({ uid, kids, setKids, kind }: { uid: string; kids: Child[]; setKids: (k: Child[]) => void; kind: AccountKind }) {
  const [f, setF] = useState({ first_name: "", age: 7, avatar: "star" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Panel>
      <h2 className="text-2xl">{kind === "parent" ? "أطفالي" : "الطلاب المشاركون"}</h2>
      <p className="mt-1 text-ink-soft">نحفظ الاسم الأول والعمر فقط، ولا يظهر في المعرض غيرهما.</p>
      {kids.length ? (
        <ul className="mt-4 flex flex-wrap gap-3">
          {kids.map((k) => (
            <li key={k.id} className="flex items-center gap-3 rounded-2xl bg-[#fff8ea] py-2 pe-2 ps-3">
              <ChildAvatar id={k.avatar} size={40} />
              <span className="font-bold text-navy">
                {k.first_name} <small className="text-ink-soft">{ar(k.age)} سنوات</small>
              </span>
              <button
                type="button"
                className="cc-x !h-8 !w-8 !text-base"
                aria-label={`احذف ${k.first_name}`}
                onClick={async () => {
                  if (!confirm(`حذف ${k.first_name}؟ ستُحذف مشاركاته أيضًا.`)) return;
                  await removeChild(k.id);
                  setKids(kids.filter((x) => x.id !== k.id));
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_9rem_auto]">
        <label className="cc-field">
          <span>الاسم الأول</span>
          <input className="cc-input" value={f.first_name} maxLength={24} onChange={(e) => setF({ ...f, first_name: e.target.value })} placeholder="مثل: خالد" />
        </label>
        <label className="cc-field">
          <span>العمر</span>
          <select className="cc-input" value={f.age} onChange={(e) => setF({ ...f, age: +e.target.value })}>
            {Array.from({ length: 13 }, (_, i) => i + 3).map((a) => (
              <option key={a} value={a}>
                {ar(a)} سنوات
              </option>
            ))}
          </select>
        </label>
        <Button
          variant="navy"
          disabled={busy || f.first_name.trim().length < 2}
          onClick={async () => {
            setBusy(true);
            setErr(null);
            try {
              const c = await addChild({ account_id: uid, first_name: f.first_name.trim(), age: f.age, avatar: f.avatar });
              setKids([...kids, c]);
              setF({ first_name: "", age: 7, avatar: avatars[(kids.length + 1) % avatars.length] });
            } catch (e) {
              setErr(arabicError(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          أضف
        </Button>
      </div>
      <div className="cc-choice mt-3" aria-label="الشعار">
        {avatars.map((a) => (
          <button key={a} type="button" className={cn("!p-2", f.avatar === a && "is-on")} onClick={() => setF({ ...f, avatar: a })} aria-pressed={f.avatar === a} aria-label={a}>
            <ChildAvatar id={a} size={36} />
          </button>
        ))}
      </div>
      {err ? <p className="cc-error mt-3">{err}</p> : null}
    </Panel>
  );
}

function ProfileForm({ uid, email, initialName, onSaved }: { uid: string; email: string; initialName: string; onSaved: () => void }) {
  const [kind, setKind] = useState<AccountKind>("parent");
  const [name, setName] = useState(initialName);
  const [org, setOrg] = useState("");
  const [city, setCity] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="cc mx-auto max-w-2xl">
      <Panel>
        <p className="eyebrow">خطوة أخيرة</p>
        <h1 className="text-3xl">أكمل حسابك في جمول</h1>
        <p className="mt-1 font-bold text-ink-soft">{email}</p>
        <div className="mt-5 grid gap-4">
          <div>
            <span className="font-bold text-navy">نوع الحساب</span>
            <div className="cc-choice mt-2">
              {KINDS.map((k) => (
                <button key={k.id} type="button" className={cn(kind === k.id && "is-on")} onClick={() => setKind(k.id)} aria-pressed={kind === k.id}>
                  <span>
                    {k.label}
                    <small className="block text-ink-soft">{k.hint}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <label className="cc-field">
            <span>{kind === "parent" ? "اسمك" : "اسم المسؤول"}</span>
            <input className="cc-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          {kind !== "parent" ? (
            <label className="cc-field">
              <span>اسم {kind === "school" ? "المدرسة" : "الروضة"}</span>
              <input className="cc-input" value={org} maxLength={80} onChange={(e) => setOrg(e.target.value)} />
              <small>يظهر اسم الجهة بجانب أعمال طلابها في المعرض.</small>
            </label>
          ) : null}
          <label className="cc-field">
            <span>المدينة (اختياري)</span>
            <input className="cc-input" value={city} maxLength={40} onChange={(e) => setCity(e.target.value)} />
          </label>
          {err ? <p className="cc-error">{err}</p> : null}
          <Button
            size="lg"
            disabled={busy || name.trim().length < 2 || (kind !== "parent" && org.trim().length < 2)}
            onClick={async () => {
              setBusy(true);
              setErr(null);
              try {
                await saveAccount({ id: uid, kind, display_name: name.trim(), org_name: kind === "parent" ? null : org.trim(), city: city.trim() || null });
                onSaved();
              } catch (e) {
                setErr(arabicError(e));
                setBusy(false);
              }
            }}
          >
            احفظ وتابع
          </Button>
        </div>
      </Panel>
    </div>
  );
}

function AuthForm() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") await signIn(email.trim(), password);
      else if (mode === "up") {
        const r = await signUp(email.trim(), password, name.trim());
        if (r.needsConfirm) setMsg({ ok: true, text: "أرسلنا رسالة تأكيد إلى بريدك. افتحها واضغط الرابط، ثم عد وسجّل الدخول." });
      } else {
        await resetPassword(email.trim());
        setMsg({ ok: true, text: "أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك." });
      }
    } catch (e) {
      setMsg({ ok: false, text: arabicError(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cc mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2">
      <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-start">
        <div className="flex gap-2">
          <KindArt kind="drawing" size={70} />
          <KindArt kind="story" size={70} />
          <KindArt kind="photo" size={70} />
          <KindArt kind="video" size={70} />
        </div>
        <h1 className="text-4xl">حساب العائلة والمدرسة</h1>
        <p className="text-lg leading-8 text-ink-soft">سجّل لتضيف أطفالك أو طلابك، وترفع أعمالهم في المسابقات الإبداعية، وتصوّت لأجمل الأعمال.</p>
        <ul className="cc-list" style={{ "--tone": "#2FA866" } as React.CSSProperties}>
          <li>لا يحتاج الطفل إلى حساب خاص به.</li>
          <li>نعرض الاسم الأول والعمر فقط.</li>
          <li>كل عمل يراجعه فريق الجمعية قبل نشره.</li>
        </ul>
      </div>
      <Panel>
        <div className="cc-tabs mb-5 w-full">
          {(
            [
              ["in", "دخول"],
              ["up", "حساب جديد"],
            ] as const
          ).map(([m, l]) => (
            <button key={m} type="button" className={cn("flex-1 justify-center", mode === m && "is-on")} onClick={() => setMode(m)}>
              {l}
            </button>
          ))}
        </div>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          {mode === "up" ? (
            <label className="cc-field">
              <span>الاسم</span>
              <input className="cc-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} />
            </label>
          ) : null}
          <label className="cc-field">
            <span>البريد الإلكتروني</span>
            <input className="cc-input" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          {mode !== "reset" ? (
            <label className="cc-field">
              <span>كلمة المرور</span>
              <input className="cc-input" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "up" ? "new-password" : "current-password"} required minLength={8} />
              {mode === "up" ? <small>٨ أحرف على الأقل</small> : null}
            </label>
          ) : null}
          {msg ? <p className={msg.ok ? "cc-ok" : "cc-error"}>{msg.text}</p> : null}
          <Button size="lg" type="submit" disabled={busy}>
            {busy ? "لحظة…" : mode === "in" ? "دخول" : mode === "up" ? "أنشئ الحساب" : "أرسل الرابط"}
          </Button>
          <button type="button" className="cc-link text-sm" onClick={() => setMode(mode === "reset" ? "in" : "reset")}>
            {mode === "reset" ? "العودة لتسجيل الدخول" : "نسيت كلمة المرور؟"}
          </button>
        </form>
      </Panel>
    </div>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="cc mx-auto max-w-md">
      <Panel>
        <h1 className="text-3xl">كلمة مرور جديدة</h1>
        <label className="cc-field mt-4">
          <span>كلمة المرور الجديدة</span>
          <input className="cc-input" type="password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} autoComplete="new-password" />
        </label>
        {msg ? <p className="cc-error mt-3">{msg}</p> : null}
        <div className="mt-4">
          <Button
            disabled={pw.length < 8}
            onClick={async () => {
              try {
                await updatePassword(pw);
                onDone();
              } catch (e) {
                setMsg(arabicError(e));
              }
            }}
          >
            احفظ
          </Button>
        </div>
      </Panel>
    </div>
  );
}
