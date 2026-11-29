"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";

export function CastCard({ title, name, photo, busy, primary, nameLabel, onName, onPhoto, onClear, onRemove, children }: {
  title: string;
  name: string;
  nameLabel: string;
  photo?: string;
  busy: boolean;
  primary?: boolean;
  onName: (name: string) => void;
  onPhoto: (file: File) => void;
  onClear: () => void;
  onRemove?: () => void;
  children: ReactNode;
}) {
  const photoLabel = primary ? "صورة البطل" : `صورة ${title}`;

  return (
    <fieldset className="zz-passport" data-primary={primary}>
      <legend className="sr-only">{title}</legend>
      <div className="zz-passport-top">
        <strong>{title}</strong>
        {onRemove && (
          <button type="button" className="zz-round" aria-label={`حذف ${title}`} onClick={onRemove}><Glyph name="close" size={18} /></button>
        )}
      </div>
      <div className="zz-passport-person">
        <div className="zz-passport-photo">
          <label className="zz-file">
            {photo ? <Image unoptimized src={photo} width={112} height={112} alt={photoLabel} /> : <CartoonIcon name="photos" size={54} />}
            <span className="zz-photo-add"><Glyph name={photo ? "refresh" : "plus"} size={16} /></span>
            <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`اختر ${photoLabel}`} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) onPhoto(file);
            }} />
          </label>
          <small aria-live="polite">{busy ? "نجهّز الصورة…" : "صورة اختيارية"}</small>
          {photo && <button type="button" className="zz-text-button zz-clear-photo" onClick={onClear} aria-label={`حذف ${photoLabel}`}>حذف الصورة</button>}
        </div>
        <div className="zz-passport-fields">
          <label className="zz-field">
            <span>الاسم الأول</span>
            <input aria-label={nameLabel} autoComplete="off" maxLength={32} value={name} placeholder="الاسم الأول" onChange={(event) => onName(event.target.value)} />
          </label>
          {children}
        </div>
      </div>
    </fieldset>
  );
}
