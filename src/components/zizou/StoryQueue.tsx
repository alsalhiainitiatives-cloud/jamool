"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRoles, useSession } from "@/lib/creative/api";
import { getStoryQueue, reviewStoryTicket, storyServiceUnavailable, type QueueTicket, type RequestState } from "@/lib/zizou/books";

const labels = { pending: "قيد المراجعة", approved: "مقبول", rejected: "مرفوض" };

export function StoryQueue() {
  const session = useSession();
  const user = session?.user.id;
  const [access, setAccess] = useState<"loading" | "allowed" | "denied">("loading");
  const [tickets, setTickets] = useState<QueueTicket[]>();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState<string>();
  const [confirm, setConfirm] = useState<{ ticket: QueueTicket; decision: Exclude<RequestState, "pending"> }>();

  useEffect(() => {
    if (!user) return;
    let stale = false;
    setAccess("loading");
    setProblem("");
    setTickets(undefined);
    getRoles(user).then(async (roles) => {
      if (stale) return;
      if (!roles.includes("admin")) {
        setAccess("denied");
        return;
      }
      setAccess("allowed");
      const items = await getStoryQueue();
      if (!stale) setTickets(items);
    }).catch((error: unknown) => {
      if (!stale) setProblem(storyServiceUnavailable(error) ? "خدمة طلبات الحكايات غير مهيأة في قاعدة البيانات." : "تعذّر تحميل طلبات الحكايات.");
    });
    return () => { stale = true; };
  }, [user]);

  async function apply() {
    if (!confirm || busy) return;
    const { ticket, decision } = confirm;
    setProblem("");
    setBusy(ticket.id);
    try {
      await reviewStoryTicket(ticket.id, decision);
      setTickets((items) => items?.map((item) => item.id === ticket.id ? { ...item, status: decision } : item));
      setConfirm(undefined);
    } catch {
      setProblem("تعذّر حفظ القرار. حدّث الصفحة وراجع حالة الطلب.");
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <section className="zz-width py-12">
      <h1 className="text-4xl font-extrabold">طلبات الحكايات</h1>
      <div className="mt-6 grid gap-4">
        {session === null ? <Link className="zz-btn zz-btn-light justify-self-start" href="/account">سجّل الدخول</Link> : null}
        {session && access === "denied" && <p>لوحة الطلبات مخصّصة لمديري المنصة.</p>}
        {session && access !== "denied" && tickets === undefined && !problem && <p role="status">جارٍ تحميل الطلبات…</p>}
        {session && access === "allowed" && tickets?.length === 0 && <p>لا توجد طلبات حتى الآن.</p>}
        {problem && <p className="zz-problem" role="alert">{problem}</p>}
        {session && access === "allowed" && tickets?.map((ticket) => (
          <article key={ticket.id} className="grid gap-3 rounded-2xl border border-[#d6c4db] bg-[#fffaf1] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="grid gap-1">
              <h2 className="text-xl font-extrabold">{ticket.title}</h2>
              <p className="text-sm">{ticket.kind === "print" ? "طلب طباعة" : "طلب نشر"} · {labels[ticket.status]} · {new Date(ticket.created_at).toLocaleDateString("ar-SA")} · <bdi>{ticket.id.slice(0, 8)}</bdi></p>
              {ticket.contact && <p className="text-sm">بريد وليّ الأمر <a className="underline" href={`mailto:${ticket.contact}`}><bdi>{ticket.contact}</bdi></a></p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link className="zz-btn zz-btn-light" href={`/stories/community/${ticket.book_id}`}>اعرض الكتاب وملف PDF</Link>
              {ticket.status === "pending" && (
                <>
                  <button className="zz-btn zz-btn-primary" type="button" disabled={Boolean(busy)} onClick={() => setConfirm({ ticket, decision: "approved" })}>{ticket.kind === "publish" ? "اعتماد النشر" : "قبول الطباعة"}</button>
                  <button className="zz-btn zz-btn-light" type="button" disabled={Boolean(busy)} onClick={() => setConfirm({ ticket, decision: "rejected" })}>رفض</button>
                </>
              )}
            </div>
            {confirm?.ticket.id === ticket.id && (
              <div className="grid gap-2 border-t border-[#d6c4db] pt-3 sm:col-span-2">
                <p>{confirm.decision === "rejected" ? "تأكيد رفض هذا الطلب؟" : ticket.kind === "publish" ? "بعد الاعتماد ستظهر الحكاية ورسومها لجميع زوّار المكتبة. تأكّد من مراجعة النص والصور." : "تأكيد قبول طلب الطباعة؟"}</p>
                <div className="flex gap-2">
                  <button type="button" className="zz-btn zz-btn-primary" disabled={Boolean(busy)} onClick={apply}>{busy ? "جارٍ الحفظ…" : "تأكيد القرار"}</button>
                  <button type="button" className="zz-btn zz-btn-light" disabled={Boolean(busy)} onClick={() => setConfirm(undefined)}>إلغاء</button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
