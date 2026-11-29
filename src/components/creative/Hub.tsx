"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Glyph } from "@/components/ui/Glyph";
import { arabicError, listCompetitions, useSession, type CompetitionCard, type Kind } from "@/lib/creative/api";
import { KindArt, PhaseChip, Spinner, ar, fmtDate, kindMeta, nextStep, works as worksAr, votes as votesAr } from "./ui";

const KIND_LINES: Record<Kind, string> = {
  drawing: "ارسم بخيالك",
  story: "اكتب حكايتك",
  photo: "التقط الجمال",
  video: "اعرض موهبتك",
};

export function CreativeHub() {
  const session = useSession();
  const [items, setItems] = useState<CompetitionCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Kind | "all">("all");

  useEffect(() => {
    listCompetitions()
      .then(setItems)
      .catch((e) => setError(arabicError(e)));
  }, []);

  const shown = (items ?? []).filter((c) => filter === "all" || c.kind === filter);

  return (
    <div className="cc">
      {/* the four kinds */}
      <section aria-label="أنواع المسابقات">
        <div className="cc-kinds">
          {(Object.keys(kindMeta) as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              className="cc-kind"
              style={{ "--soft": kindMeta[k].soft, outline: filter === k ? `3px solid ${kindMeta[k].color}` : undefined } as CSSProperties}
              onClick={() => setFilter((f) => (f === k ? "all" : k))}
              aria-pressed={filter === k}
            >
              <KindArt kind={k} size={84} />
              <b>{kindMeta[k].noun === "صورة" ? "أجمل صورة" : `أفضل ${kindMeta[k].noun}`}</b>
              <small>{KIND_LINES[k]}</small>
            </button>
          ))}
        </div>
      </section>

      {/* competitions */}
      <section className="mt-12" aria-labelledby="cc-list-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">مسابقات الجمعية</p>
            <h2 id="cc-list-title" className="text-3xl sm:text-4xl">
              {filter === "all" ? "شارك وأبدِع" : `مسابقات ${kindMeta[filter].label}`}
            </h2>
          </div>
          {session === null ? (
            <Button href="/account" variant="navy" size="sm">
              سجّل وأضف طفلك
            </Button>
          ) : session ? (
            <Button href="/account" variant="soft" size="sm">
              حسابي وأعمال أطفالي
            </Button>
          ) : null}
        </div>
        {error ? <p className="cc-error">{error}</p> : null}
        {!items && !error ? <Spinner /> : null}
        {items && !shown.length ? <p className="cc-panel text-center font-bold text-ink-soft">لا توجد مسابقات من هذا النوع الآن، ترقّبها قريبًا.</p> : null}
        <div className="cc-cards">
          {shown.map((c) => (
            <CompetitionTile key={c.id} c={c} />
          ))}
        </div>
      </section>

      {/* how to take part */}
      <section className="mt-16" aria-labelledby="cc-how">
        <p className="eyebrow">خطوة بخطوة</p>
        <h2 id="cc-how" className="mb-5 text-3xl sm:text-4xl">
          كيف تشارك؟
        </h2>
        <ol className="cc-steps">
          {[
            ["سجّل وأضف طفلك", "ولي الأمر أو المدرسة أو الروضة ينشئ حسابًا، ويضيف الطفل باسمه الأول وعمره فقط."],
            ["ارفع العمل", "رسمة أو قصة أو صورة أو فيديو من عمل الطفل نفسه، مع موافقة ولي الأمر."],
            ["المراجعة", "يراجع فريق الجمعية كل عمل قبل نشره، ليبقى المعرض آمنًا ومناسبًا للأطفال."],
            ["التصويت والتتويج", "يصوّت الجمهور المسجّل، وتقيّم لجنة التحكيم، ثم تُعلن النتائج ويُكرَّم الفائزون."],
          ].map(([t, p], i) => (
            <li key={t} className="cc-step">
              <span className="cc-step-n">{ar(i + 1)}</span>
              <b>{t}</b>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* how winners are chosen */}
      <section className="mt-16" aria-labelledby="cc-fair">
        <div className="cc-panel">
          <div className="text-center">
            <p className="eyebrow">عادلة وشفافة</p>
            <h2 id="cc-fair" className="text-3xl sm:text-4xl">
              كيف نختار الفائزين؟
            </h2>
          </div>
          <div className="cc-formula mt-6">
            <span className="cc-formula-part" style={{ "--bg": "#EEE6FF" } as CSSProperties}>
              <b>٦٠٪</b>
              <span>تقييم لجنة التحكيم</span>
            </span>
            <span className="cc-formula-op">+</span>
            <span className="cc-formula-part" style={{ "--bg": "#FFE3E1" } as CSSProperties}>
              <b>٤٠٪</b>
              <span>تصويت الجمهور</span>
            </span>
            <span className="cc-formula-op">=</span>
            <span className="cc-formula-part" style={{ "--bg": "#FFF1C9" } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand icon */}
              <img src="/assets/icons/competitions.webp" alt="" width={44} height={44} />
              <span>الدرجة النهائية</span>
            </span>
          </div>
          <ul className="cc-list mt-6 grid gap-2 sm:grid-cols-2" style={{ "--tone": "#7A52D6" } as CSSProperties}>
            <li>تقيّم اللجنة كل عمل في أربعة معايير: الإبداع، والالتزام بالموضوع، وجودة التنفيذ، والجهد.</li>
            <li>يصوّت أصحاب الحسابات المسجّلة فقط، ولكل حساب ثلاثة أصوات في كل مسابقة.</li>
            <li>لا يمكن التصويت لعمل طفلك، ولا التصويت للعمل نفسه مرتين.</li>
            <li>عند التعادل يتقدّم العمل الأعلى في تقييم اللجنة، ثم الأكثر أصواتًا.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function CompetitionTile({ c }: { c: CompetitionCard }) {
  const k = kindMeta[c.kind];
  const step = nextStep(c);
  const action = c.phase === "submit" ? "شارك الآن" : c.phase === "vote" ? "صوّت الآن" : c.phase === "results" ? "شاهد الفائزين" : "التفاصيل";
  return (
    <Link href={`/competitions/creative/${c.slug}`} className="cc-card" style={{ "--soft": k.soft, "--tone": k.color } as CSSProperties}>
      <div className="cc-card-top">
        <PhaseChip phase={c.phase} />
        <KindArt kind={c.kind} size={110} />
      </div>
      <div className="cc-card-body">
        <span className="cc-card-kicker">{c.title}</span>
        <h3>{c.theme}</h3>
        <p>{c.description}</p>
        <div className="cc-card-meta">
          <span>
            <Glyph name="star" size={15} /> {ar(c.age_min)}–{ar(c.age_max)} سنة
          </span>
          {c.entries > 0 ? <span>{worksAr(c.entries)}</span> : null}
          {c.votes > 0 ? <span>{votesAr(c.votes)}</span> : null}
          <span>حتى {fmtDate(c.phase === "submit" || c.phase === "soon" ? c.submit_until : c.vote_until)}</span>
        </div>
      </div>
      <div className="cc-card-foot">
        <small>{step ?? "انتهت المسابقة"}</small>
        <span className="cc-go">
          {action} <Glyph name="forward" size={15} />
        </span>
      </div>
    </Link>
  );
}
