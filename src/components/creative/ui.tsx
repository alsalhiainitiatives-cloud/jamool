"use client";

/* eslint-disable @next/next/no-img-element -- signed storage URLs and fixed brand icons */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Emblem, emblems, type EmblemId } from "@/components/thaloob/mathtug/Emblems";
import { cn } from "@/lib/cn";
import { fileUrls, type Competition, type CompetitionCard, type Kind, type MediaType, type Phase } from "@/lib/creative/api";
import "./creative.css";

export const kindMeta: Record<Kind, { label: string; noun: string; icon: string; color: string; soft: string; accept: string; hint: string }> = {
  drawing: { label: "رسم", noun: "رسمة", icon: "/assets/icons/art.webp", color: "#E8505B", soft: "#FFE3E1", accept: "image/jpeg,image/png,image/webp,image/heic,application/pdf", hint: "صورة واضحة للرسمة (JPG أو PNG) أو ملف PDF" },
  story: { label: "قصة", noun: "قصة", icon: "/assets/icons/stories.webp", color: "#7A52D6", soft: "#EEE6FF", accept: "application/pdf,image/jpeg,image/png,image/webp", hint: "اكتب القصة هنا، ويمكنك إرفاق رسمة أو ملف PDF" },
  video: { label: "فيديو", noun: "فيديو", icon: "/assets/icons/media.webp", color: "#2F7BEA", soft: "#DFEBFF", accept: "video/mp4,video/webm,video/quicktime", hint: "فيديو MP4 أو MOV حتى ٥٠ ميغابايت" },
  photo: { label: "تصوير", noun: "صورة", icon: "/assets/icons/photo.webp", color: "#1FA9AD", soft: "#DDF6F4", accept: "image/jpeg,image/png,image/webp,image/heic", hint: "صورة JPG أو PNG بجودة واضحة" },
};

export const phaseMeta: Record<Phase, { label: string; tone: string }> = {
  soon: { label: "قريبًا", tone: "#8A93B8" },
  submit: { label: "المشاركة مفتوحة", tone: "#2FA866" },
  review: { label: "مراجعة الأعمال", tone: "#E59A1B" },
  vote: { label: "التصويت مفتوح", tone: "#E8505B" },
  judging: { label: "التحكيم", tone: "#7A52D6" },
  results: { label: "النتائج معلنة", tone: "#1F2552" },
};

const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]).replace(/\./g, "٫");
const dateFmt = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "long" });
/** Arabic counting: «عمل واحد»، «عملان»، «٣ أعمال»، «١٢ عملًا». */
export function count(n: number, [one, two, few, many]: [string, string, string, string]) {
  if (n === 1) return `${one} واحد`;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${ar(n)} ${few}`;
  return `${ar(n)} ${many}`;
}
export const works = (n: number) => count(n, ["عمل", "عملان", "أعمال", "عملًا"]);
export const votes = (n: number) => (n === 0 ? "لا أصوات" : count(n, ["صوت", "صوتان", "أصوات", "صوتًا"]));
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));

export function phaseOf(c: Pick<Competition, "opens_at" | "submit_until" | "vote_from" | "vote_until" | "results_at">, now = Date.now()): Phase {
  if (now < +new Date(c.opens_at)) return "soon";
  if (now < +new Date(c.submit_until)) return "submit";
  if (now < +new Date(c.vote_from)) return "review";
  if (now < +new Date(c.vote_until)) return "vote";
  if (now < +new Date(c.results_at)) return "judging";
  return "results";
}

/** «باقي ٥ أيام» to the next milestone of the competition. */
export function nextStep(c: Pick<Competition, "opens_at" | "submit_until" | "vote_from" | "vote_until" | "results_at">) {
  const p = phaseOf(c);
  const target = { soon: c.opens_at, submit: c.submit_until, review: c.vote_from, vote: c.vote_until, judging: c.results_at, results: null }[p];
  const verb = { soon: "تبدأ المشاركة", submit: "تنتهي المشاركة", review: "يبدأ التصويت", vote: "ينتهي التصويت", judging: "تُعلن النتائج", results: "" }[p];
  if (!target) return null;
  const ms = +new Date(target) - Date.now();
  const days = Math.ceil(ms / 86400000);
  const when = days > 1 ? `بعد ${ar(days)} ${days <= 10 ? "أيام" : "يومًا"}` : ms > 3600000 ? `بعد ${ar(Math.ceil(ms / 3600000))} ساعة` : "قريبًا جدًا";
  return `${verb} ${when}`;
}

export function KindArt({ kind, size = 72, className }: { kind: Kind; size?: number; className?: string }) {
  return <img src={kindMeta[kind].icon} alt="" width={size} height={size} className={cn("cc-kind-art", className)} style={{ width: size, height: size }} draggable={false} />;
}

export function PhaseChip({ phase, className }: { phase: Phase; className?: string }) {
  return (
    <span className={cn("cc-phase", `is-${phase}`, className)} style={{ "--tone": phaseMeta[phase].tone } as CSSProperties}>
      <span className="cc-phase-dot" aria-hidden />
      {phaseMeta[phase].label}
    </span>
  );
}

const STEPS: { key: Phase; label: string; at: keyof Competition }[] = [
  { key: "submit", label: "المشاركة", at: "opens_at" },
  { key: "review", label: "المراجعة", at: "submit_until" },
  { key: "vote", label: "التصويت", at: "vote_from" },
  { key: "judging", label: "التحكيم", at: "vote_until" },
  { key: "results", label: "النتائج", at: "results_at" },
];
const ORDER: Phase[] = ["soon", "submit", "review", "vote", "judging", "results"];

export function Timeline({ c }: { c: Competition | CompetitionCard }) {
  const p = phaseOf(c);
  const at = ORDER.indexOf(p);
  return (
    <ol className="cc-timeline" aria-label="مراحل المسابقة">
      {STEPS.map((s) => {
        const i = ORDER.indexOf(s.key);
        return (
          <li key={s.key} className={cn(i < at && "is-done", i === at && "is-now")}>
            <span className="cc-tl-dot" aria-hidden>
              {i < at ? "✓" : ar(i)}
            </span>
            <b>{s.label}</b>
            <small>{fmtDate(String(c[s.at as keyof typeof c]))}</small>
          </li>
        );
      })}
    </ol>
  );
}

export const avatars: EmblemId[] = emblems;
export function ChildAvatar({ id, size = 40 }: { id: string; size?: number }) {
  const e = (avatars as string[]).includes(id) ? (id as EmblemId) : "star";
  return (
    <span className="cc-avatar" style={{ width: size, height: size }}>
      <Emblem id={e} size={Math.round(size * 0.68)} />
    </span>
  );
}

/** A competition entry's media: image, video, PDF or written story. */
export function EntryMedia({ path, type, body, title, cover }: { path: string | null; type: MediaType; body?: string | null; title: string; cover?: boolean }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true;
    if (path) fileUrls([path]).then((m) => live && setUrl(m[path] ?? "")).catch(() => {});
    return () => {
      live = false;
    };
  }, [path]);
  if (type === "text" || (!path && body)) {
    return (
      <div className={cn("cc-media cc-media-text", cover && "is-cover")}>
        <p>{cover ? (body ?? "").slice(0, 220) + ((body ?? "").length > 220 ? "…" : "") : body}</p>
      </div>
    );
  }
  if (!url) return <div className={cn("cc-media cc-media-wait", cover && "is-cover")} aria-label="جارٍ التحميل" />;
  if (type === "image") return <img src={url} alt={title} className={cn("cc-media", cover && "is-cover")} loading="lazy" />;
  if (type === "video") return cover ? <video src={`${url}#t=0.5`} className={cn("cc-media", "is-cover")} muted playsInline preload="metadata" /> : <video src={url} className="cc-media" controls playsInline preload="metadata" />;
  return cover ? (
    <div className={cn("cc-media cc-media-pdf", "is-cover")}>
      <span>PDF</span>
    </div>
  ) : (
    <object data={url} type="application/pdf" className="cc-media cc-media-doc" aria-label={title}>
      <a href={url} target="_blank" rel="noreferrer" className="cc-link">
        افتح الملف
      </a>
    </object>
  );
}

export function Panel({ children, className, tone }: { children: ReactNode; className?: string; tone?: string }) {
  return (
    <div className={cn("cc-panel", className)} style={tone ? ({ "--tone": tone } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}

export function Spinner({ label = "لحظة واحدة…" }: { label?: string }) {
  return (
    <div className="cc-spinner" role="status">
      <span aria-hidden />
      {label}
    </div>
  );
}
