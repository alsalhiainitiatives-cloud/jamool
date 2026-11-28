"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { CatalogItem } from "@/lib/zizou/types";

export function LibraryEditor() {
  const [manuscript, setManuscript] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [published, setPublished] = useState<CatalogItem>();

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setMessage("");
    setPublished(undefined);
    try {
      const response = await fetch("/api/zizou/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${fields.get("token")}` },
        body: JSON.stringify({ title: fields.get("title"), author: fields.get("author"), blurb: fields.get("blurb"), text: manuscript, rights: fields.get("rights") === "on" }),
      });
      const data = await response.json() as { item?: CatalogItem };
      if (!response.ok || !data.item) {
        if (response.status === 401) setMessage("رمز التحرير غير صحيح.");
        else if (response.status === 503) setMessage("حفظ القصص غير مهيّأ في هذه البيئة.");
        else if (response.status === 400) setMessage("راجع بيانات القصة ونصها وأكّد حقوق التخصيص.");
        else setMessage("تعذّر حفظ القصة. حاول مجددًا.");
        return;
      }
      setPublished(data.item);
      setManuscript("");
      form.reset();
    } catch {
      setMessage("تعذّر حفظ القصة. حاول مجددًا.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="zz-form" onSubmit={publish}>
      <div className="zz-fields">
        <label className="zz-field"><span>عنوان القصة</span><input name="title" required minLength={2} maxLength={90} /></label>
        <label className="zz-field"><span>اسم المؤلف</span><input name="author" required minLength={2} maxLength={90} /></label>
      </div>
      <label className="zz-field"><span>وصف قصير للمكتبة</span><textarea name="blurb" rows={2} required minLength={10} maxLength={220} /></label>
      <label className="zz-field"><span>رفع ملف نصي UTF-8</span><input type="file" accept=".txt,text/plain" onChange={async (event) => {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        try {
          if (!file.name.toLowerCase().endsWith(".txt") || file.size > 50_000) throw new Error("file");
          const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
          if (text.length > 12_000) {
            setMessage("يتجاوز نص القصة الحد الأقصى البالغ ١٢٬٠٠٠ حرف.");
            return;
          }
          setManuscript(text);
          setMessage("");
        } catch {
          setMessage("اختر ملف TXT بترميز UTF-8 وحجم لا يتجاوز 50 كيلوبايت.");
        }
      }} /></label>
      <label className="zz-field"><span>النص الكامل</span><textarea value={manuscript} onChange={(event) => setManuscript(event.target.value)} rows={8} required minLength={80} maxLength={12_000} /></label>
      <label className="zz-consent"><input name="rights" required type="checkbox" /><span>لدينا إذن نشر القصة ومعالجتها لتخصيص الشخصيات بالذكاء الاصطناعي.</span></label>
      <label className="zz-field"><span>رمز فريق التحرير</span><input name="token" required type="password" autoComplete="off" /></label>
      {message && <p className="zz-problem" role="alert">{message}</p>}
      {published && <p className="zz-status" role="status">نُشرت «{published.title}». <Link href="/ai#personal">افتح مكتبة زيزو</Link></p>}
      <div className="zz-form-footer"><button className="zz-btn zz-btn-primary" disabled={sending} type="submit">{sending ? "جارٍ حفظ القصة…" : "انشر في المكتبة"}</button></div>
    </form>
  );
}
