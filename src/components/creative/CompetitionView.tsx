"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Glyph } from "@/components/ui/Glyph";
import { cn } from "@/lib/cn";
import {
  arabicError,
  gallery,
  getCompetition,
  leaderboard,
  myVoteCount,
  unvote,
  useSession,
  vote,
  type Competition,
  type GalleryEntry,
  type Ranked,
} from "@/lib/creative/api";
import { ChildAvatar, EntryMedia, KindArt, Panel, PhaseChip, Spinner, Timeline, ar, fmtDate, kindMeta, nextStep, phaseOf, works as worksAr, votes as votesAr } from "./ui";

type Tab = "gallery" | "board" | "about";

export function CompetitionView({ slug }: { slug: string }) {
  const session = useSession();
  const uid = session?.user.id ?? null;
  const [c, setC] = useState<Competition | null | undefined>(undefined);
  const [works, setWorks] = useState<GalleryEntry[] | null>(null);
  const [board, setBoard] = useState<Ranked[] | null>(null);
  const [used, setUsed] = useState(0);
  const [tab, setTab] = useState<Tab | null>(null);
  const [open, setOpen] = useState<GalleryEntry | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    getCompetition(slug)
      .then(setC)
      .catch(() => setC(null));
  }, [slug]);

  const refresh = useCallback(async () => {
    if (!c) return;
    const [g, b] = await Promise.all([gallery(c.id), leaderboard(c.id)]);
    setWorks(g);
    setBoard(b);
    if (uid) setUsed(await myVoteCount(c.id, uid));
  }, [c, uid]);
  useEffect(() => {
    if (c && session !== undefined) refresh().catch((e) => setMsg({ ok: false, text: arabicError(e) }));
  }, [c, session, refresh]);

  const phase = c ? phaseOf(c) : "soon";
  const k = c ? kindMeta[c.kind] : kindMeta.drawing;
  const current: Tab = tab ?? (phase === "results" ? "board" : phase === "vote" ? "gallery" : works && works.length ? "gallery" : "about");
  const left = c ? Math.max(0, c.max_votes_per_account - used) : 0;

  const toggleVote = async (w: GalleryEntry) => {
    if (!c) return;
    if (!uid) {
      setMsg({ ok: false, text: "سجّل الدخول لتتمكن من التصويت." });
      return;
    }
    setBusy(w.id);
    setMsg(null);
    try {
      if (w.my_vote) await unvote(w.id, uid);
      else await vote(w.id, uid, c.id);
      await refresh();
      setOpen((o) => (o && o.id === w.id ? { ...o, my_vote: !w.my_vote, votes: w.votes + (w.my_vote ? -1 : 1) } : o));
      if (!w.my_vote) setMsg({ ok: true, text: `صوّتَّ لـ«${w.title}». شكرًا لتشجيعك!` });
    } catch (e) {
      setMsg({ ok: false, text: arabicError(e) });
    } finally {
      setBusy(null);
    }
  };

  if (c === undefined) return <Spinner />;
  if (c === null)
    return (
      <Panel className="text-center">
        <h2 className="text-2xl">لم نجد هذه المسابقة</h2>
        <div className="mt-4">
          <Button href="/competitions/creative" variant="navy">
            كل المسابقات
          </Button>
        </div>
      </Panel>
    );

  return (
    <div className="cc" style={{ "--soft": k.soft, "--tone": k.color } as CSSProperties}>
      {/* head */}
      <div className="cc-head">
        <div className="cc-head-art">
          <KindArt kind={c.kind} size={120} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <PhaseChip phase={phase} />
            {nextStep(c) ? <span className="font-bold text-ink-soft">{nextStep(c)}</span> : null}
          </div>
          <h1 className="mt-2">{c.title}</h1>
          <p className="cc-head-theme">{c.theme}</p>
          <div className="cc-head-meta">
            <span>
              <Glyph name="star" size={15} /> من {ar(c.age_min)} إلى {ar(c.age_max)} سنة
            </span>
            <span>{kindMeta[c.kind].label}</span>
            {works ? <span>{worksAr(works.length)} في المعرض</span> : null}
          </div>
        </div>
      </div>

      <Panel className="mt-6">
        <Timeline c={c} />
      </Panel>

      {/* what can I do now */}
      <div className="cc-cta mt-6">
        {phase === "submit" ? (
          <>
            <p>
              المشاركة مفتوحة حتى {fmtDate(c.submit_until)}
              <small>ارفع {k.noun} طفلك، وستظهر في المعرض بعد مراجعتها.</small>
            </p>
            <Button href={`/competitions/creative/${c.slug}/submit`} size="lg">
              شارك بعمل طفلك
            </Button>
          </>
        ) : phase === "vote" ? (
          <>
            <p>
              اختر الأعمال التي أعجبتك
              <small>لكل حساب {ar(c.max_votes_per_account)} أصوات في هذه المسابقة، ويمكنك تغيير رأيك حتى {fmtDate(c.vote_until)}.</small>
            </p>
            {uid ? (
              <span className="cc-votes-left" aria-label={`بقي لك ${left} صوت`}>
                بقي لك {ar(left)}
                <i>
                  {Array.from({ length: c.max_votes_per_account }, (_, i) => (
                    <span key={i} className={cn(i >= left && "is-used")} />
                  ))}
                </i>
              </span>
            ) : (
              <Button href="/account" variant="navy">
                سجّل الدخول للتصويت
              </Button>
            )}
          </>
        ) : phase === "results" ? (
          <p>
            أُعلنت النتائج، مبارك للفائزين وشكرًا لكل المشاركين!
            <small>الدرجة النهائية: {ar(Math.round(c.jury_weight * 100))}٪ لجنة التحكيم و{ar(Math.round((1 - c.jury_weight) * 100))}٪ تصويت الجمهور.</small>
          </p>
        ) : phase === "soon" ? (
          <p>
            تبدأ المشاركة في {fmtDate(c.opens_at)}
            <small>جهّز فكرتك من الآن، وأنشئ حسابك وأضف طفلك.</small>
          </p>
        ) : (
          <p>
            {phase === "review" ? "يراجع فريق الجمعية الأعمال الآن" : "لجنة التحكيم تقيّم الأعمال الآن"}
            <small>{phase === "review" ? `يبدأ التصويت في ${fmtDate(c.vote_from)}.` : `تُعلن النتائج في ${fmtDate(c.results_at)}.`}</small>
          </p>
        )}
      </div>
      {msg ? <p className={cn("mt-4", msg.ok ? "cc-ok" : "cc-error")} role="status">{msg.text}</p> : null}

      {/* tabs */}
      <div className="mt-8 flex justify-center">
        <div className="cc-tabs" role="tablist">
          {(
            [
              ["gallery", "المعرض", works?.length],
              ["board", "المتصدرون", null],
              ["about", "عن المسابقة", null],
            ] as const
          ).map(([id, label, n]) => (
            <button key={id} type="button" role="tab" aria-selected={current === id} className={cn(current === id && "is-on")} onClick={() => setTab(id)}>
              {label}
              {n ? <span className="cc-count">{ar(n)}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {current === "gallery" ? (
          !works ? (
            <Spinner />
          ) : works.length ? (
            <div className="cc-gallery">
              {works.map((w) => (
                <article key={w.id} className="cc-work">
                  <button type="button" className="cc-work-open" onClick={() => setOpen(w)} aria-label={`افتح ${w.title}`}>
                    <EntryMedia path={w.media_path} type={w.media_type} body={w.body} title={w.title} cover />
                    <span className="cc-work-type">{w.media_type === "video" ? "فيديو" : w.media_type === "text" ? "قصة" : w.media_type === "pdf" ? "ملف" : k.noun}</span>
                  </button>
                  <div className="cc-work-info">
                    <ChildAvatar id={w.child_avatar} size={38} />
                    <div>
                      <b>{w.title}</b>
                      <small>
                        {w.child_name}، {ar(w.child_age)} سنوات{w.org_name ? `، ${w.org_name}` : ""}
                      </small>
                    </div>
                    <Heart w={w} phase={phase} busy={busy === w.id} onClick={() => toggleVote(w)} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Panel className="text-center">
              <p className="text-lg font-bold text-ink-soft">{phase === "submit" || phase === "soon" ? "لا توجد أعمال معروضة بعد. كن أول المشاركين!" : "لا توجد أعمال معروضة في هذه المسابقة."}</p>
            </Panel>
          )
        ) : null}

        {current === "board" ? <Board c={c} rows={board} /> : null}

        {current === "about" ? (
          <div className="grid gap-5 md:grid-cols-2">
            <Panel className="md:col-span-2">
              <h2 className="text-2xl">عن المسابقة</h2>
              <p className="mt-2 text-lg leading-8 text-ink-soft">{c.description}</p>
            </Panel>
            <Panel>
              <h3 className="text-xl">الشروط</h3>
              <ul className="cc-list mt-3">
                {c.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
                <li>كل عمل يراجعه فريق الجمعية قبل نشره.</li>
              </ul>
            </Panel>
            <Panel>
              <h3 className="text-xl">الجوائز</h3>
              <ul className="cc-list mt-3" style={{ "--tone": "#F5B301" } as CSSProperties}>
                {c.prizes.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </Panel>
          </div>
        ) : null}
      </div>

      {open ? (
        <div className="cc-modal" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
          <div className="cc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-head">
              <ChildAvatar id={open.child_avatar} size={44} />
              <div>
                <b>{open.title}</b>
                <small>
                  {open.child_name}، {ar(open.child_age)} سنوات{open.org_name ? `، ${open.org_name}` : ""}
                </small>
              </div>
              <button type="button" className="cc-x" onClick={() => setOpen(null)} aria-label="إغلاق" autoFocus>
                ×
              </button>
            </div>
            <div className="cc-modal-body">
              <EntryMedia path={open.media_path} type={open.media_type} body={open.media_type === "text" ? open.body : null} title={open.title} />
              {open.body && open.media_type !== "text" ? <div className="cc-media cc-media-text mt-4">{open.body}</div> : null}
            </div>
            <div className="cc-modal-foot">
              <span className="font-bold text-ink-soft">{open.mine ? "هذا عمل طفلك، بالتوفيق!" : phase === "vote" ? "أعجبك؟ امنحه قلبك" : votesAr(open.votes)}</span>
              <Heart w={open} phase={phase} busy={busy === open.id} onClick={() => toggleVote(open)} big />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Heart({ w, phase, busy, onClick, big }: { w: GalleryEntry; phase: string; busy: boolean; onClick: () => void; big?: boolean }) {
  const can = phase === "vote" && !w.mine;
  return (
    <button
      type="button"
      className={cn("cc-heart", w.my_vote && "is-on is-pop", big && "px-5")}
      disabled={!can || busy}
      onClick={onClick}
      aria-pressed={w.my_vote}
      aria-label={can ? (w.my_vote ? `ألغِ صوتك لـ${w.title}` : `صوّت لـ${w.title}`) : votesAr(w.votes)}
      title={w.mine ? "لا يمكنك التصويت لعمل طفلك" : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden fill={w.my_vote ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.1 4c2 0 3.4 1.1 4.9 3 1.5-1.9 2.9-3 4.9-3 3.3 0 5.5 3.2 4.3 6.6C19.5 15.4 12 20 12 20z" />
      </svg>
      {ar(w.votes)}
      {big && can ? <span>{w.my_vote ? "صوّتَّ" : "صوّت"}</span> : null}
    </button>
  );
}

export function Board({ c, rows }: { c: Competition; rows: Ranked[] | null }) {
  const top = useMemo(() => (rows ?? []).slice(0, 3), [rows]);
  if (!rows) return <Spinner />;
  if (!rows.length)
    return (
      <Panel className="text-center">
        <p className="text-lg font-bold text-ink-soft">ستظهر لوحة المتصدرين حين تُعرض الأعمال ويبدأ التصويت.</p>
      </Panel>
    );
  const full = rows[0]?.is_final;
  const final = phaseOf(c) === "results";
  const order = [top[1], top[0], top[2]];
  return (
    <div>
      <p className="mb-6 text-center font-bold text-ink-soft">
        {final
          ? "الترتيب النهائي بعد احتساب تقييم لجنة التحكيم وتصويت الجمهور."
          : full
            ? "معاينة للفريق: الدرجة النهائية الحالية (تظهر للجمهور بعد إعلان النتائج)."
            : "ترتيب مباشر حسب أصوات الجمهور. الترتيب النهائي يضيف تقييم لجنة التحكيم."}
      </p>
      <div className="cc-podium">
        {order.map((r, i) =>
          r ? (
            <div key={r.entry_id} className={cn("cc-pod", `p${r.rank <= 3 ? r.rank : 3}`)}>
              <div className="cc-pod-pic">
                <EntryMedia path={r.media_path} type={r.media_type} title={r.title} cover />
              </div>
              <span className="cc-pod-medal">{ar(r.rank)}</span>
              <b>{r.title}</b>
              <small>
                {r.child_name}، {ar(r.child_age)} سنوات
              </small>
              <div className="cc-pod-base">{full ? ar(r.final_score) : votesAr(r.votes)}</div>
            </div>
          ) : (
            <div key={i} />
          ),
        )}
      </div>
      <div className="mt-8 overflow-x-auto">
        <table className="cc-table">
          <thead>
            <tr>
              <th>الترتيب</th>
              <th>العمل</th>
              <th>الأصوات</th>
              {full ? <th className="hide-sm">اللجنة</th> : null}
              <th>{full ? "النهائية" : "نقاط الجمهور"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.entry_id}>
                <td>
                  <span className="cc-rank">{ar(r.rank)}</span>
                </td>
                <td>
                  <div className="cc-who">
                    <ChildAvatar id={r.child_avatar} size={36} />
                    <div>
                      <b>{r.title}</b>
                      <small>
                        {r.child_name}، {ar(r.child_age)} سنوات{r.org_name ? `، ${r.org_name}` : ""}
                      </small>
                    </div>
                  </div>
                </td>
                <td className="cc-num">{ar(r.votes)}</td>
                {full ? <td className="cc-num hide-sm">{r.judges ? ar(r.jury_score ?? 0) : "—"}</td> : null}
                <td style={{ minWidth: "8rem" }}>
                  <div className="flex items-center gap-2">
                    <span className="cc-num">{ar(r.final_score)}</span>
                    <span className="cc-bar flex-1">
                      <i style={{ width: `${Math.min(100, r.final_score)}%` }} />
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-center text-sm font-bold text-ink-soft">
        <Link href="/competitions/creative" className="cc-link">
          كيف نحسب الدرجات؟
        </Link>
      </p>
    </div>
  );
}
