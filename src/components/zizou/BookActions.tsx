"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { arabicError, useSession } from "@/lib/creative/api";
import { storyServiceUnavailable, submitStoryBook, type RequestKind, type StoryTicket } from "@/lib/zizou/books";
import type { SceneMedia, ZizouStory } from "@/lib/zizou/types";
import type { PageLayout } from "./LookPicker";

const actionText = { publish: "اطلب النشر", print: "اطلب الطباعة" };
const statusText = { pending: "قيد المراجعة", approved: "مقبول", rejected: "لم يُقبل" };

export function BookActions({ story, media, layout, demo, readOnly, children }: {
  story: ZizouStory; media: SceneMedia[]; layout: PageLayout; demo: boolean; readOnly?: boolean; children?: ReactNode;
}) {
  const ready = story.scenes.every((_, index) => Boolean(media[index]?.image));
  return (
    <section className="zz-book-actions" aria-label="خيارات الكتاب">
      {children}
      <DownloadBook story={story} media={media} layout={layout} ready={ready} />
      {!readOnly && <RequestBook story={story} media={media} layout={layout} ready={ready && !demo} demo={demo} />}
      {!ready && <p className="zz-action-note">تتاح خيارات الكتاب بعد اكتمال الرسوم.</p>}
    </section>
  );
}

function DownloadBook({ story, media, layout, ready }: {
  story: ZizouStory; media: SceneMedia[]; layout: PageLayout; ready: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const { makeBookPdf } = await import("@/lib/zizou/book-pdf");
      const file = await makeBookPdf(story, media, layout);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${story.title.replace(/[\\/:*?"<>|]/g, " ").trim() || "حكاية جمّول"}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="zz-book-action zz-action-pdf" type="button" disabled={!ready || busy} aria-label="تحميل PDF" title={busy ? "نجهّز الكتاب…" : "تحميل PDF"} onClick={download}>
        <ZizouIcon name="download" size={23} /> {busy && <span className="sr-only" role="status">نجهّز الكتاب…</span>}
      </button>
      {error && <p className="zz-problem zz-action-note" role="alert">تعذّر تجهيز الملف. جرّب التنزيل مرة أخرى.</p>}
    </>
  );
}

function RequestBook({ story, media, layout, ready, demo }: {
  story: ZizouStory; media: SceneMedia[]; layout: PageLayout; ready: boolean; demo: boolean;
}) {
  const session = useSession();
  const [kind, setKind] = useState<RequestKind>();
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [tickets, setTickets] = useState<Partial<Record<RequestKind, StoryTicket>>>({});
  const [message, setMessage] = useState("");
  const book = useRef<{ owner: string; id: string } | null>(null);

  async function submit() {
    if (!session || !kind || !consent || !ready || sending) return;
    const owner = session.user.id;
    if (book.current?.owner !== owner) book.current = { owner, id: crypto.randomUUID() };
    setMessage("");
    setSending(true);
    try {
      const ticket = await submitStoryBook(book.current.id, kind, story, media, layout);
      setTickets((current) => ({ ...current, [kind]: ticket }));
      setKind(undefined);
      setMessage(`وصل الطلب إلى فريق جمّول. رقم المتابعة ${ticket.ticket.slice(0, 8)}.`);
    } catch (error) {
      const reason = typeof error === "object" && error && "message" in error ? String(error.message) : "";
      if (storyServiceUnavailable(error)) setMessage("خدمة الطلبات غير متاحة حاليًا. يمكنك تنزيل الكتاب بصيغة PDF.");
      else if (reason === "sign-in") setMessage("سجّل الدخول بحساب وليّ الأمر.");
      else if (reason.includes("story request limit")) setMessage("وصلت إلى الحد اليومي للطلبات.");
      else setMessage(arabicError(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {(["print", "publish"] as const).map((item) => (
        <button key={item} className={`zz-book-action zz-action-${item}`} type="button" disabled={!ready || sending || Boolean(tickets[item])} aria-label={actionText[item]} title={tickets[item] ? statusText[tickets[item].state] : actionText[item]} aria-expanded={kind === item} onClick={() => {
          setKind(item);
          setConsent(false);
          setMessage("");
        }}>
          <ZizouIcon name={item === "print" ? "print" : "upload"} size={23} />
          {tickets[item] && <span className="sr-only">{statusText[tickets[item].state]}</span>}
        </button>
      ))}
      {demo && <p className="zz-action-note">طلبات الطباعة والنشر متاحة للحكايات المنشأة في عالم زيزو.</p>}
      {kind && (
        <div className="zz-request-box">
          <h3>{actionText[kind]}</h3>
          {session === undefined ? <p role="status">نراجع حسابك…</p> : !session ? (
            <p>سجّل دخول وليّ الأمر ثم عد إلى الكتاب لإرسال الطلب. <Link target="_blank" href="/account">سجّل الدخول</Link></p>
          ) : (
            <label className="zz-consent">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              <span>{kind === "publish"
                ? "أنا وليّ الأمر وأوافق على نشر نص الحكاية ورسومها للعامة بعد مراجعتها. تحققت من موافقة أصحاب الصور ومن خلوّ الحكاية من بيانات خاصة."
                : "أنا وليّ الأمر وأوافق على إرسال الكتاب للإدارة ومشاركته مع فريق الطباعة، والتواصل معي عبر بريد حسابي لتنسيق الطباعة."}</span>
            </label>
          )}
          <div className="zz-request-buttons">
            <button className="zz-btn zz-btn-light" type="button" disabled={sending} onClick={() => setKind(undefined)}>إلغاء</button>
            {session && <button className="zz-btn zz-btn-primary" type="button" disabled={!consent || sending} onClick={submit}>{sending ? "جارٍ الإرسال…" : "إرسال الطلب"}</button>}
          </div>
        </div>
      )}
      {message && <p className="zz-action-note" role="status">{message}</p>}
    </>
  );
}
