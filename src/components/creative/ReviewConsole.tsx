"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  allCompetitions,
  arabicError,
  getRoles,
  leaderboard,
  reviewQueue,
  saveCompetition,
  saveScore,
  setEntryStatus,
  setRole,
  staffList,
  useSession,
  type Competition,
  type Kind,
  type QueueEntry,
  type Ranked,
  type StaffMember,
  type StaffRole,
} from "@/lib/creative/api";
import { Board } from "./CompetitionView";
import { EntryMedia, KindArt, Panel, PhaseChip, Spinner, ar, fmtDate, kindMeta, phaseOf, votes as votesAr } from "./ui";

type Tab = "review" | "judge" | "results" | "manage" | "team";
const ROLE_AR: Record<StaffRole, string> = { admin: "مدير", reviewer: "مراجع", judge: "محكّم" };

export function ReviewConsole() {
  const session = useSession();
  const uid = session?.user.id;
  const [roles, setRoles] = useState<StaffRole[] | null>(null);
  const [comps, setComps] = useState<Competition[]>([]);
  const [compId, setCompId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("review");

  const loadComps = useCallback(async () => {
    const list = await allCompetitions();
    setComps(list);
    setCompId((id) => id ?? list.find((c) => ["review", "submit", "vote"].includes(phaseOf(c)))?.id ?? list[0]?.id ?? null);
  }, []);
  useEffect(() => {
    if (!uid) return;
    getRoles(uid)
      .then((r) => {
        setRoles(r);
        if (r.length) {
          loadComps();
          if (!r.includes("admin") && !r.includes("reviewer")) setTab("judge");
        }
      })
      .catch(() => setRoles([]));
  }, [uid, loadComps]);

  if (session === undefined || (uid && roles === null)) return <Spinner />;
  if (!session || !roles?.length)
    return (
      <Panel className="text-center">
        <h1 className="text-3xl">لوحة فريق المسابقات</h1>
        <p className="mt-2 text-lg text-ink-soft">هذه الصفحة لفريق الجمعية: المراجعين والمحكّمين والمدير.</p>
        <div className="mt-4">
          <Button href="/account?next=/competitions/creative/review" variant="navy">
            {session ? "حسابي" : "تسجيل الدخول"}
          </Button>
        </div>
      </Panel>
    );

  const is = (r: StaffRole) => roles.includes("admin") || roles.includes(r);
  const comp = comps.find((c) => c.id === compId) ?? null;
  const tabs: [Tab, string, boolean][] = [
    ["review", "المراجعة", is("reviewer")],
    ["judge", "التحكيم", is("judge")],
    ["results", "النتائج", true],
    ["manage", "المسابقات", roles.includes("admin")],
    ["team", "الفريق", roles.includes("admin")],
  ];

  return (
    <div className="cc grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">لوحة الفريق، {roles.map((r) => ROLE_AR[r]).join("، ")}</p>
          <h1 className="text-3xl sm:text-4xl">المسابقات الإبداعية</h1>
        </div>
        {tab !== "team" ? (
          <label className="cc-field min-w-64">
            <span>المسابقة</span>
            <select className="cc-input" value={compId ?? ""} onChange={(e) => setCompId(e.target.value || null)}>
              {tab === "manage" ? <option value="">+ مسابقة جديدة</option> : null}
              {comps.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}: {c.theme} {c.status !== "published" ? `(${c.status === "draft" ? "مسودة" : "مؤرشفة"})` : ""}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <div className="cc-tabs flex-wrap" role="tablist">
        {tabs
          .filter((t) => t[2])
          .map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={cn(tab === id && "is-on")} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
      </div>

      {comp && tab !== "manage" && tab !== "team" ? (
        <div className="flex flex-wrap items-center gap-3">
          <KindArt kind={comp.kind} size={48} />
          <b className="font-display text-xl text-navy">
            {comp.title}: {comp.theme}
          </b>
          <PhaseChip phase={phaseOf(comp)} />
        </div>
      ) : null}

      {tab === "review" && comp && uid ? <Queue comp={comp} mode="review" uid={uid} /> : null}
      {tab === "judge" && comp && uid ? <Queue comp={comp} mode="judge" uid={uid} /> : null}
      {tab === "results" && comp ? <Results comp={comp} /> : null}
      {tab === "manage" ? <Editor key={compId ?? "new"} comp={comp} onSaved={async (c) => (await loadComps(), setCompId(c.id))} /> : null}
      {tab === "team" && uid ? <Team uid={uid} /> : null}
    </div>
  );
}

function Queue({ comp, mode, uid }: { comp: Competition; mode: "review" | "judge"; uid: string }) {
  const [rows, setRows] = useState<QueueEntry[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "all">(mode === "review" ? "pending" : "all");
  const load = useCallback(() => reviewQueue(comp.id).then(setRows).catch((e) => setErr(arabicError(e))), [comp.id]);
  useEffect(() => {
    setRows(null);
    load();
  }, [load]);
  if (!rows) return <Spinner />;
  const list = rows.filter((r) => (mode === "judge" ? r.status === "approved" : filter === "pending" ? r.status === "pending" : true));
  const pending = rows.filter((r) => r.status === "pending").length;
  return (
    <div className="grid gap-4">
      {mode === "review" ? (
        <div className="cc-tabs w-fit">
          <button type="button" className={cn(filter === "pending" && "is-on")} onClick={() => setFilter("pending")}>
            بانتظار المراجعة <span className="cc-count">{ar(pending)}</span>
          </button>
          <button type="button" className={cn(filter === "all" && "is-on")} onClick={() => setFilter("all")}>
            الكل <span className="cc-count">{ar(rows.length)}</span>
          </button>
        </div>
      ) : (
        <p className="font-bold text-ink-soft">قيّم كل عمل من ١ إلى ١٠ في أربعة معايير. متوسط اللجنة يمثّل {ar(Math.round(comp.jury_weight * 100))}٪ من الدرجة النهائية.</p>
      )}
      {err ? <p className="cc-error">{err}</p> : null}
      {!list.length ? <Panel className="text-center font-bold text-ink-soft">{mode === "review" ? "لا توجد أعمال بانتظار المراجعة." : "لا توجد أعمال مقبولة للتحكيم بعد."}</Panel> : null}
      {list.map((r) => (mode === "review" ? <ReviewItem key={r.id} r={r} onDone={load} /> : <JudgeItem key={r.id} r={r} uid={uid} onDone={load} />))}
    </div>
  );
}

function EntryHead({ r }: { r: QueueEntry }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <b className="font-display text-xl text-navy">{r.title}</b>
        <span className={cn("cc-status", `is-${r.status}`)}>{{ pending: "بانتظار المراجعة", approved: "مقبول", rejected: "مرفوض", withdrawn: "مسحوب" }[r.status]}</span>
      </div>
      <p className="text-sm font-bold text-ink-soft">
        {r.child_name}، {ar(r.child_age)} سنوات، {r.account_kind === "parent" ? "ولي أمر" : r.org_name} ({r.account_name})، {fmtDate(r.created_at)}
        {r.status === "approved" ? `، ${votesAr(r.votes)}، لجنة ${r.jury_avg !== null ? ar(r.jury_avg) : "—"} (${ar(r.judges)})` : ""}
      </p>
    </div>
  );
}

function ReviewItem({ r, onDone }: { r: QueueEntry; onDone: () => void }) {
  const [note, setNote] = useState(r.review_note ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const act = async (status: QueueEntry["status"]) => {
    if (status === "rejected" && note.trim().length < 3) return setErr("اكتب سببًا قصيرًا يصل لولي الأمر.");
    setBusy(true);
    setErr(null);
    try {
      await setEntryStatus(r.id, status, status === "rejected" ? note.trim() : null);
      onDone();
    } catch (e) {
      setErr(arabicError(e));
      setBusy(false);
    }
  };
  return (
    <div className="cc-q">
      <div className="cc-q-media">
        <EntryMedia path={r.media_path} type={r.media_type} body={r.body} title={r.title} cover />
      </div>
      <div className="grid content-start gap-3">
        <EntryHead r={r} />
        <details>
          <summary className="cursor-pointer font-bold text-[#6a3fb5]">اعرض العمل كاملًا</summary>
          <div className="mt-3">
            <EntryMedia path={r.media_path} type={r.media_type} body={r.media_type === "text" ? r.body : null} title={r.title} />
            {r.body && r.media_type !== "text" ? <div className="cc-media cc-media-text mt-3">{r.body}</div> : null}
          </div>
        </details>
        <input className="cc-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="سبب الرفض (يظهر لولي الأمر)" maxLength={300} />
        {err ? <p className="cc-error">{err}</p> : null}
        <div className="flex flex-wrap gap-2">
          {r.status !== "approved" ? (
            <Button size="sm" onClick={() => act("approved")} disabled={busy}>
              قبول ونشر
            </Button>
          ) : null}
          {r.status !== "rejected" ? (
            <Button size="sm" variant="soft" onClick={() => act("rejected")} disabled={busy}>
              رفض
            </Button>
          ) : null}
          {r.status !== "pending" ? (
            <Button size="sm" variant="ghost" onClick={() => act("pending")} disabled={busy}>
              إعادة إلى المراجعة
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const CRITERIA = [
  ["creativity", "الإبداع"],
  ["theme", "الموضوع"],
  ["quality", "جودة التنفيذ"],
  ["effort", "الجهد"],
] as const;

function JudgeItem({ r, uid, onDone }: { r: QueueEntry; uid: string; onDone: () => void }) {
  const [s, setS] = useState({ creativity: r.my_score?.creativity ?? 7, theme: r.my_score?.theme ?? 7, quality: r.my_score?.quality ?? 7, effort: r.my_score?.effort ?? 7 });
  const [note, setNote] = useState(r.my_score?.note ?? "");
  const [state, setState] = useState<"idle" | "busy" | "saved">(r.my_score ? "saved" : "idle");
  const [err, setErr] = useState<string | null>(null);
  const avg = (s.creativity + s.theme + s.quality + s.effort) / 4;
  return (
    <div className="cc-q">
      <div className="cc-q-media">
        <EntryMedia path={r.media_path} type={r.media_type} body={r.body} title={r.title} cover />
      </div>
      <div className="grid content-start gap-3">
        <EntryHead r={r} />
        <details>
          <summary className="cursor-pointer font-bold text-[#6a3fb5]">اعرض العمل كاملًا</summary>
          <div className="mt-3">
            <EntryMedia path={r.media_path} type={r.media_type} body={r.media_type === "text" ? r.body : null} title={r.title} />
          </div>
        </details>
        <div className="cc-scores">
          {CRITERIA.map(([key, label]) => (
            <label key={key} className="cc-score">
              <span>
                {label} <b>{ar(s[key])}</b>
              </span>
              <input type="range" min={1} max={10} value={s[key]} onChange={(e) => (setS({ ...s, [key]: +e.target.value }), setState("idle"))} />
            </label>
          ))}
        </div>
        <input className="cc-input" value={note} onChange={(e) => (setNote(e.target.value), setState("idle"))} placeholder="ملاحظة للجنة (اختياري)" maxLength={400} />
        {err ? <p className="cc-error">{err}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            disabled={state !== "idle"}
            onClick={async () => {
              setState("busy");
              setErr(null);
              try {
                await saveScore(r.id, uid, { ...s, note: note.trim() || null });
                setState("saved");
                onDone();
              } catch (e) {
                setErr(arabicError(e));
                setState("idle");
              }
            }}
          >
            {state === "saved" ? "حُفظ التقييم" : state === "busy" ? "لحظة…" : "احفظ التقييم"}
          </Button>
          <span className="font-bold text-ink-soft">درجتك: {ar((avg * 10).toFixed(1))} من ١٠٠</span>
        </div>
      </div>
    </div>
  );
}

function Results({ comp }: { comp: Competition }) {
  const [rows, setRows] = useState<Ranked[] | null>(null);
  useEffect(() => {
    setRows(null);
    leaderboard(comp.id).then(setRows).catch(() => setRows([]));
  }, [comp.id]);
  return (
    <div className="grid gap-4">
      <Panel>
        <p className="font-bold text-ink-soft">
          الدرجة النهائية = {ar(Math.round(comp.jury_weight * 100))}٪ × متوسط اللجنة + {ar(Math.round((1 - comp.jury_weight) * 100))}٪ × نقاط الجمهور. نقاط الجمهور = أصوات العمل ÷ أعلى عدد أصوات × ١٠٠ (يُحسب الأعلى ١٠ أصوات على الأقل حتى لا يغيّر صوت واحد النتيجة). الجمهور يرى الترتيب النهائي بعد {fmtDate(comp.results_at)}.
        </p>
      </Panel>
      <Board c={comp} rows={rows} />
    </div>
  );
}

const toLocal = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocal = (v: string) => new Date(v).toISOString();

function Editor({ comp, onSaved }: { comp: Competition | null; onSaved: (c: Competition) => void }) {
  const day = 86400000;
  const now = Date.now();
  const [f, setF] = useState({
    title: comp?.title ?? "أفضل رسمة",
    slug: comp?.slug ?? "",
    kind: (comp?.kind ?? "drawing") as Kind,
    theme: comp?.theme ?? "",
    description: comp?.description ?? "",
    rules: (comp?.rules ?? []).join("\n"),
    prizes: (comp?.prizes ?? []).join("\n"),
    age_min: comp?.age_min ?? 4,
    age_max: comp?.age_max ?? 12,
    opens_at: toLocal(comp?.opens_at ?? new Date(now).toISOString()),
    submit_until: toLocal(comp?.submit_until ?? new Date(now + 21 * day).toISOString()),
    vote_from: toLocal(comp?.vote_from ?? new Date(now + 24 * day).toISOString()),
    vote_until: toLocal(comp?.vote_until ?? new Date(now + 34 * day).toISOString()),
    results_at: toLocal(comp?.results_at ?? new Date(now + 38 * day).toISOString()),
    jury_weight: comp?.jury_weight ?? 0.6,
    max_votes_per_account: comp?.max_votes_per_account ?? 3,
    max_entries_per_child: comp?.max_entries_per_child ?? 1,
    status: comp?.status ?? "draft",
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const text = (key: keyof typeof f, label: string, extra?: { long?: boolean; ltr?: boolean; hint?: string }) => (
    <label className="cc-field">
      <span>{label}</span>
      {extra?.long ? (
        <textarea className="cc-input !min-h-28" value={String(f[key])} onChange={(e) => set({ [key]: e.target.value } as Partial<typeof f>)} />
      ) : (
        <input className="cc-input" dir={extra?.ltr ? "ltr" : undefined} value={String(f[key])} onChange={(e) => set({ [key]: e.target.value } as Partial<typeof f>)} />
      )}
      {extra?.hint ? <small>{extra.hint}</small> : null}
    </label>
  );
  const date = (key: "opens_at" | "submit_until" | "vote_from" | "vote_until" | "results_at", label: string) => (
    <label className="cc-field">
      <span>{label}</span>
      <input className="cc-input" type="datetime-local" dir="ltr" value={f[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  return (
    <Panel tone={kindMeta[f.kind].color}>
      <h2 className="text-2xl">{comp ? "تعديل المسابقة" : "مسابقة جديدة"}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <span className="font-bold text-navy">النوع</span>
          <div className="cc-choice mt-2">
            {(Object.keys(kindMeta) as Kind[]).map((k) => (
              <button key={k} type="button" className={cn(f.kind === k && "is-on")} onClick={() => set({ kind: k })} style={{ "--tone": kindMeta[k].color } as CSSProperties}>
                <KindArt kind={k} size={36} />
                {kindMeta[k].label}
              </button>
            ))}
          </div>
        </div>
        {text("title", "عنوان المسابقة", { hint: "مثل: أفضل رسمة" })}
        {text("theme", "الموضوع", { hint: "مثل: وطني الأخضر" })}
        {text("slug", "الرابط (بالإنجليزية)", { ltr: true, hint: "أحرف إنجليزية صغيرة وأرقام وشرطات، مثل: green-drawing-2027" })}
        <div className="grid grid-cols-2 gap-3">
          <label className="cc-field">
            <span>من عمر</span>
            <input className="cc-input" type="number" min={3} max={15} value={f.age_min} onChange={(e) => set({ age_min: +e.target.value })} />
          </label>
          <label className="cc-field">
            <span>إلى عمر</span>
            <input className="cc-input" type="number" min={3} max={15} value={f.age_max} onChange={(e) => set({ age_max: +e.target.value })} />
          </label>
        </div>
        <div className="md:col-span-2">{text("description", "الوصف", { long: true })}</div>
        {text("rules", "الشروط (شرط في كل سطر)", { long: true })}
        {text("prizes", "الجوائز (جائزة في كل سطر)", { long: true })}
        {date("opens_at", "تبدأ المشاركة")}
        {date("submit_until", "تنتهي المشاركة")}
        {date("vote_from", "يبدأ التصويت")}
        {date("vote_until", "ينتهي التصويت")}
        {date("results_at", "إعلان النتائج")}
        <label className="cc-field">
          <span>
            وزن لجنة التحكيم: {ar(Math.round(f.jury_weight * 100))}٪، الجمهور {ar(Math.round((1 - f.jury_weight) * 100))}٪
          </span>
          <input type="range" min={0} max={100} step={5} value={Math.round(f.jury_weight * 100)} onChange={(e) => set({ jury_weight: +e.target.value / 100 })} />
        </label>
        <label className="cc-field">
          <span>أصوات كل حساب في المسابقة</span>
          <input className="cc-input" type="number" min={1} max={20} value={f.max_votes_per_account} onChange={(e) => set({ max_votes_per_account: +e.target.value })} />
        </label>
        <label className="cc-field">
          <span>مشاركات كل طفل</span>
          <input className="cc-input" type="number" min={1} max={5} value={f.max_entries_per_child} onChange={(e) => set({ max_entries_per_child: +e.target.value })} />
        </label>
        <div className="md:col-span-2">
          <span className="font-bold text-navy">الحالة</span>
          <div className="cc-choice mt-2">
            {(
              [
                ["draft", "مسودة (للفريق فقط)"],
                ["published", "منشورة للجميع"],
                ["archived", "مؤرشفة"],
              ] as const
            ).map(([v, l]) => (
              <button key={v} type="button" className={cn(f.status === v && "is-on")} onClick={() => set({ status: v })}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
      {msg ? <p className={cn("mt-4", msg.ok ? "cc-ok" : "cc-error")}>{msg.text}</p> : null}
      <div className="mt-5">
        <Button
          size="lg"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              const saved = await saveCompetition({
                ...(comp ? { id: comp.id } : {}),
                title: f.title.trim(),
                slug: f.slug.trim().toLowerCase(),
                kind: f.kind,
                theme: f.theme.trim(),
                description: f.description.trim(),
                rules: f.rules.split("\n").map((x) => x.trim()).filter(Boolean),
                prizes: f.prizes.split("\n").map((x) => x.trim()).filter(Boolean),
                age_min: f.age_min,
                age_max: f.age_max,
                opens_at: fromLocal(f.opens_at),
                submit_until: fromLocal(f.submit_until),
                vote_from: fromLocal(f.vote_from),
                vote_until: fromLocal(f.vote_until),
                results_at: fromLocal(f.results_at),
                jury_weight: f.jury_weight,
                max_votes_per_account: f.max_votes_per_account,
                max_entries_per_child: f.max_entries_per_child,
                status: f.status,
              });
              setMsg({ ok: true, text: "حُفظت المسابقة." });
              onSaved(saved);
            } catch (e) {
              setMsg({ ok: false, text: arabicError(e) });
            } finally {
              setBusy(false);
            }
          }}
        >
          احفظ المسابقة
        </Button>
      </div>
    </Panel>
  );
}

function Team({ uid }: { uid: string }) {
  const [list, setList] = useState<StaffMember[] | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRoleState] = useState<StaffRole>("reviewer");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(() => staffList().then(setList).catch((e) => setMsg({ ok: false, text: arabicError(e) })), []);
  useEffect(() => {
    load();
  }, [load]);
  const apply = async (em: string, r: StaffRole | "none") => {
    setMsg(null);
    try {
      await setRole(em, r);
      setMsg({ ok: true, text: r === "none" ? "أُزيلت الصلاحية." : "حُفظت الصلاحية." });
      setEmail("");
      load();
    } catch (e) {
      setMsg({ ok: false, text: arabicError(e) });
    }
  };
  return (
    <Panel>
      <h2 className="text-2xl">فريق المسابقات</h2>
      <p className="mt-1 text-ink-soft">المراجع يقبل الأعمال أو يرفضها، والمحكّم يقيّم الأعمال المقبولة، والمدير يدير كل شيء. يجب أن يسجّل الشخص في جمول أولًا.</p>
      {list ? (
        <ul className="mt-4 grid gap-2">
          {list.map((m) => (
            <li key={m.user_id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#fff8ea] p-3">
              <div className="min-w-0 flex-1">
                <b className="text-navy">{m.name ?? m.email}</b>
                <p className="text-sm font-bold text-ink-soft" dir="ltr">
                  {m.email}
                </p>
              </div>
              <select className="cc-input !w-auto" value={m.role} onChange={(e) => apply(m.email, e.target.value as StaffRole)} disabled={m.user_id === uid}>
                {(Object.keys(ROLE_AR) as StaffRole[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_AR[r]}
                  </option>
                ))}
              </select>
              {m.user_id !== uid ? (
                <Button variant="ghost" size="sm" onClick={() => apply(m.email, "none")}>
                  إزالة
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <Spinner />
      )}
      <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_10rem_auto]">
        <label className="cc-field">
          <span>بريد عضو الفريق</span>
          <input className="cc-input" dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="cc-field">
          <span>الصلاحية</span>
          <select className="cc-input" value={role} onChange={(e) => setRoleState(e.target.value as StaffRole)}>
            {(Object.keys(ROLE_AR) as StaffRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_AR[r]}
              </option>
            ))}
          </select>
        </label>
        <Button variant="navy" onClick={() => apply(email.trim(), role)} disabled={!email.includes("@")}>
          أضف
        </Button>
      </div>
      {msg ? <p className={cn("mt-3", msg.ok ? "cc-ok" : "cc-error")}>{msg.text}</p> : null}
    </Panel>
  );
}
