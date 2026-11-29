"use client";

/* eslint-disable @next/next/no-img-element -- local previews of the chosen file */
import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  addChild,
  arabicError,
  getAccount,
  getCompetition,
  listChildren,
  mediaTypeOf,
  myEntries,
  submitEntry,
  useSession,
  type Account,
  type Child,
  type Competition,
  type MyEntry,
} from "@/lib/creative/api";
import { ChildAvatar, KindArt, Panel, Spinner, ar, avatars, fmtDate, kindMeta, phaseOf } from "./ui";

const MAX = 50 * 1024 * 1024;

export function SubmitWizard({ slug }: { slug: string }) {
  const session = useSession();
  const uid = session?.user.id;
  const [c, setC] = useState<Competition | null | undefined>(undefined);
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [kids, setKids] = useState<Child[]>([]);
  const [mine, setMine] = useState<MyEntry[]>([]);
  const [step, setStep] = useState(0);
  const [childId, setChildId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const [consent, setConsent] = useState(false);
  const [own, setOwn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [newKid, setNewKid] = useState({ first_name: "", age: 7, avatar: "star" });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    getCompetition(slug)
      .then(setC)
      .catch(() => setC(null));
  }, [slug]);
  useEffect(() => {
    if (!uid) return;
    getAccount(uid).then(setAccount).catch(() => setAccount(null));
    listChildren(uid).then(setKids).catch(() => {});
    myEntries(uid).then(setMine).catch(() => {});
  }, [uid]);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  if (c === undefined || session === undefined) return <Spinner />;
  if (!c) return <Panel className="text-center">لم نجد هذه المسابقة.</Panel>;
  const k = kindMeta[c.kind];
  const back = `/competitions/creative/${c.slug}`;
  const story = c.kind === "story";

  if (!session)
    return (
      <Gate kind={c.kind} title="سجّل الدخول لتشارك" text="المشاركة تتم من حساب ولي الأمر أو المدرسة أو الروضة، ليبقى الأطفال في أمان.">
        <Button href={`/account?next=/competitions/creative/${c.slug}/submit`} size="lg">
          تسجيل الدخول أو إنشاء حساب
        </Button>
      </Gate>
    );
  if (account === undefined) return <Spinner />;
  if (!account)
    return (
      <Gate kind={c.kind} title="أكمل حسابك أولًا" text="أخبرنا هل أنت ولي أمر أو مدرسة أو روضة، ثم أضف أطفالك.">
        <Button href={`/account?next=/competitions/creative/${c.slug}/submit`} size="lg">
          أكمل حسابي
        </Button>
      </Gate>
    );
  if (phaseOf(c) !== "submit")
    return (
      <Gate kind={c.kind} title="باب المشاركة مغلق" text={phaseOf(c) === "soon" ? `تبدأ المشاركة في ${fmtDate(c.opens_at)}.` : "انتهت فترة المشاركة في هذه المسابقة."}>
        <Button href={back} variant="navy">
          العودة إلى المسابقة
        </Button>
      </Gate>
    );

  if (done)
    return (
      <Gate kind={c.kind} title="وصلنا عمل طفلك!" text="سيراجعه فريق الجمعية قريبًا، وستجد حالته في صفحة حسابك. بعد الموافقة يظهر في المعرض.">
        <div className="flex flex-wrap justify-center gap-3">
          <Button href="/account" size="lg">
            تابع أعمال أطفالي
          </Button>
          <Button href={back} variant="soft" size="lg">
            العودة إلى المسابقة
          </Button>
        </div>
      </Gate>
    );

  const taken = (id: string) => mine.filter((e) => e.child_id === id && e.competition?.slug === c.slug && e.status !== "withdrawn").length >= c.max_entries_per_child;
  const fits = (ch: Child) => ch.age >= c.age_min && ch.age <= c.age_max;
  const child = kids.find((x) => x.id === childId) ?? null;
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const step1ok = !!child;
  const step2ok = title.trim().length >= 2 && (story ? words >= 30 || !!file : !!file);

  const pick = (f: File | null) => {
    setError(null);
    if (!f) return;
    if (f.size > MAX) return setError("الملف أكبر من ٥٠ ميغابايت.");
    if (!mediaTypeOf(f) || !k.accept.split(",").includes(f.type)) return setError("نوع الملف غير مناسب لهذه المسابقة.");
    setFile(f);
  };

  const add = async () => {
    if (!uid || newKid.first_name.trim().length < 2) return;
    setAdding(true);
    setError(null);
    try {
      const ch = await addChild({ account_id: uid, first_name: newKid.first_name.trim(), age: newKid.age, avatar: newKid.avatar });
      setKids((x) => [...x, ch]);
      if (fits(ch)) setChildId(ch.id);
      setNewKid({ first_name: "", age: 7, avatar: "star" });
    } catch (e) {
      setError(arabicError(e));
    } finally {
      setAdding(false);
    }
  };

  const send = async () => {
    if (!uid || !child) return;
    setError(null);
    setProgress(0.05);
    try {
      await submitEntry({ uid, competitionId: c.id, childId: child.id, title: title.trim(), body: body.trim() || null, file, onProgress: setProgress });
      setDone(true);
    } catch (e) {
      setError(arabicError(e));
      setProgress(null);
    }
  };

  return (
    <div className="cc mx-auto max-w-3xl" style={{ "--soft": k.soft, "--tone": k.color } as CSSProperties}>
      <div className="flex items-center gap-4">
        <KindArt kind={c.kind} size={84} />
        <div>
          <p className="eyebrow">{c.title}</p>
          <h1 className="text-3xl sm:text-4xl">{c.theme}</h1>
        </div>
      </div>
      <div className="cc-steps-bar mt-6" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn(i <= step && "is-on")} />
        ))}
      </div>

      <Panel className="mt-5">
        {step === 0 ? (
          <div className="grid gap-5">
            <div>
              <h2 className="text-2xl">من صاحب العمل؟</h2>
              <p className="mt-1 text-ink-soft">
                اختر الطفل. هذه المسابقة للأعمار من {ar(c.age_min)} إلى {ar(c.age_max)} سنة.
              </p>
            </div>
            {kids.length ? (
              <div className="cc-choice" role="radiogroup" aria-label="الطفل">
                {kids.map((ch) => {
                  const off = !fits(ch) || taken(ch.id);
                  return (
                    <button key={ch.id} type="button" role="radio" aria-checked={childId === ch.id} disabled={off} className={cn(childId === ch.id && "is-on")} onClick={() => setChildId(ch.id)}>
                      <ChildAvatar id={ch.avatar} size={42} />
                      <span>
                        {ch.first_name}
                        <small className="block text-ink-soft">{taken(ch.id) ? "شارك من قبل" : !fits(ch) ? "خارج الفئة العمرية" : `${ar(ch.age)} سنوات`}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
            <details className="rounded-2xl bg-[#fff8ea] p-4" open={!kids.length}>
              <summary className="cursor-pointer font-display text-lg font-bold text-navy">أضف طفلًا</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_8rem]">
                <label className="cc-field">
                  <span>الاسم الأول فقط</span>
                  <input className="cc-input" value={newKid.first_name} maxLength={24} onChange={(e) => setNewKid({ ...newKid, first_name: e.target.value })} placeholder="مثل: سارة" />
                </label>
                <label className="cc-field">
                  <span>العمر</span>
                  <select className="cc-input" value={newKid.age} onChange={(e) => setNewKid({ ...newKid, age: +e.target.value })}>
                    {Array.from({ length: 13 }, (_, i) => i + 3).map((a) => (
                      <option key={a} value={a}>
                        {ar(a)} سنوات
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="mt-4">
                <span className="font-bold text-navy">اختر شعاره</span>
                <div className="cc-choice mt-2">
                  {avatars.map((a) => (
                    <button key={a} type="button" className={cn("!p-2", newKid.avatar === a && "is-on")} onClick={() => setNewKid({ ...newKid, avatar: a })} aria-label={a} aria-pressed={newKid.avatar === a}>
                      <ChildAvatar id={a} size={40} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <Button variant="navy" size="sm" onClick={add} disabled={adding || newKid.first_name.trim().length < 2}>
                  {adding ? "لحظة…" : "أضف الطفل"}
                </Button>
              </div>
            </details>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-5">
            <div>
              <h2 className="text-2xl">{story ? "اكتب القصة" : `ارفع ${k.noun} ${child?.first_name ?? ""}`}</h2>
              <p className="mt-1 text-ink-soft">{k.hint}</p>
            </div>
            <label className="cc-field">
              <span>عنوان العمل</span>
              <input className="cc-input" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder={story ? "مثل: ثعلوب والنخلة العجيبة" : "مثل: نخلتي الخضراء"} />
            </label>
            {story ? (
              <label className="cc-field">
                <span>القصة</span>
                <textarea className="cc-input" value={body} maxLength={8000} onChange={(e) => setBody(e.target.value)} placeholder="كان يا ما كان…" />
                <small>
                  {ar(words)} كلمة {words < 30 ? "، اكتب ٣٠ كلمة على الأقل أو أرفق ملفًا" : ""}
                </small>
              </label>
            ) : null}
            {file && preview ? (
              <div className="cc-preview">
                {file.type.startsWith("image/") ? <img src={preview} alt="معاينة العمل" /> : file.type.startsWith("video/") ? <video src={preview} controls playsInline /> : <p className="p-6 text-center font-bold">ملف PDF: {file.name}</p>}
                <div className="flex items-center justify-between gap-2 p-3">
                  <small className="font-bold text-ink-soft">
                    {file.name}، {ar((file.size / 1024 / 1024).toFixed(1))} ميغابايت
                  </small>
                  <Button variant="soft" size="sm" onClick={() => setFile(null)}>
                    غيّر الملف
                  </Button>
                </div>
              </div>
            ) : (
              <label
                className={cn("cc-drop", over && "is-over")}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(false);
                  pick(e.dataTransfer.files[0] ?? null);
                }}
              >
                <input type="file" accept={k.accept} onChange={(e) => pick(e.target.files?.[0] ?? null)} aria-label={story ? "أرفق رسمة أو ملفًا (اختياري)" : `اختر ${k.noun}`} />
                <KindArt kind={c.kind} size={70} />
                <b>{story ? "أرفق رسمة أو ملف PDF (اختياري)" : `اسحب ${k.noun} هنا أو اضغط للاختيار`}</b>
                <small>حتى ٥٠ ميغابايت</small>
              </label>
            )}
          </div>
        ) : null}

        {step === 2 && child ? (
          <div className="grid gap-5">
            <div>
              <h2 className="text-2xl">قبل الإرسال</h2>
              <p className="mt-1 text-ink-soft">راجع المشاركة ثم أكّد الموافقة.</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#fff8ea] p-4">
              <ChildAvatar id={child.avatar} size={48} />
              <div>
                <b className="font-display text-lg text-navy">{title}</b>
                <p className="text-sm font-bold text-ink-soft">
                  {child.first_name}، {ar(child.age)} سنوات، {file ? file.name : "قصة مكتوبة"}
                </p>
              </div>
            </div>
            <label className="cc-check">
              <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} />
              <span>أؤكد أن هذا العمل من إنتاج {child.first_name} نفسه، وأنه لا يتضمن صورًا لأشخاص آخرين دون إذنهم.</span>
            </label>
            <label className="cc-check">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>بصفتي ولي الأمر أو الجهة المسؤولة، أوافق على عرض العمل باسم الطفل الأول وعمره فقط في معرض المسابقة بعد مراجعته، وعلى شروط المسابقة.</span>
            </label>
            {progress !== null ? (
              <div className="cc-progress" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                <i style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
            ) : null}
          </div>
        ) : null}

        {error ? <p className="cc-error mt-5">{error}</p> : null}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-dashed border-navy/10 pt-5">
          {step === 0 ? (
            <Link href={back} className="cc-link">
              العودة
            </Link>
          ) : (
            <Button variant="soft" onClick={() => setStep(step - 1)} disabled={progress !== null}>
              رجوع
            </Button>
          )}
          {step < 2 ? (
            <Button onClick={() => setStep(step + 1)} disabled={step === 0 ? !step1ok : !step2ok}>
              التالي
            </Button>
          ) : (
            <Button size="lg" onClick={send} disabled={!consent || !own || progress !== null}>
              {progress !== null ? "جارٍ الإرسال…" : "أرسل المشاركة"}
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}

function Gate({ kind, title, text, children }: { kind: Competition["kind"]; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="cc mx-auto max-w-xl">
      <Panel className="flex flex-col items-center gap-3 text-center">
        <KindArt kind={kind} size={110} />
        <h1 className="text-3xl">{title}</h1>
        <p className="text-lg text-ink-soft">{text}</p>
        <div className="mt-2">{children}</div>
      </Panel>
    </div>
  );
}
