"use client";

import Image from "next/image";
import { useState } from "react";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { animalSpecies, type AnimalSpecies, type CharacterKind } from "@/lib/zizou/types";
import "./CastCard.css";

const kinds = [
  { id: "girl", label: "أنثى" },
  { id: "boy", label: "ذكر" },
  { id: "animal", label: "حيوان" },
] as const;

const relationships = [
  { group: "العائلة", roles: ["أخ", "أخت", "أب", "أم", "جدّ", "جدّة", "عمّ", "عمّة", "خال", "خالة", "ابن عم", "ابنة عم", "ابن خال", "ابنة خال"] },
  { group: "الأصدقاء والمدرسة", roles: ["صديق", "صديقة", "زميل دراسة", "زميلة دراسة", "معلّم", "معلّمة", "جار", "جارة"] },
  { group: "أدوار أخرى", roles: ["رفيق المغامرة", "حيوان أليف", "مرشد", "منافس"] },
];
const custom = "custom";

function Avatar({ kind, animal }: { kind: CharacterKind; animal?: AnimalSpecies }) {
  if (kind === "animal") {
    return <Image src={`/assets/zizou-journey/animals/${animal ?? "rabbit"}.webp`} alt="" width={200} height={140} sizes="100px" />;
  }
  const girl = kind === "girl";
  return (
    <svg aria-hidden="true" viewBox="0 0 72 72" fill="none">
      {girl && <path d="M16 52C7 42 10 13 24 9c9-5 19-2 25 2 12 6 13 32 7 42Z" fill="#694043" stroke="#553044" strokeWidth="2.4" />}
      <path d="M13 66c1-13 10-18 23-18s22 5 23 18" fill={girl ? "#d28bce" : "#7abbd5"} stroke="#58446b" strokeWidth="2.6" />
      <path d="M29 46h14v8c-4 4-10 4-14 0Z" fill="#eab384" stroke="#8d5d59" strokeWidth="2" />
      <ellipse cx="36" cy="31" rx="18" ry="20" fill="#ffd5a8" stroke="#986553" strokeWidth="2.2" />
      <path d={girl ? "M17 28C17 15 24 8 36 8c12 0 20 7 21 17-10 2-17-4-21-9-5 7-12 11-19 12Z" : "M16 28c-2-9 3-15 7-17l-2-7 12 4c11-4 22 3 23 10 2 4 1 7 0 10-5-6-9-9-15-10-7 5-18 6-25 10Z"} fill={girl ? "#84494a" : "#5e4b46"} stroke="#553044" strokeWidth="2.2" strokeLinejoin="round" />
      {girl && <path d="m49 13 9-4v9Z" fill="#ffa2b0" stroke="#8e516d" strokeWidth="1.7" />}
      <circle cx="29" cy="33" r="2.2" fill="#422d4e" /><circle cx="44" cy="33" r="2.2" fill="#422d4e" />
      <path d="M32 40q4 4 8 0" stroke="#844657" strokeWidth="2.15" strokeLinecap="round" />
      <ellipse cx="25" cy="39" rx="3" ry="1.7" fill="#f2a5a3" /><ellipse cx="48" cy="39" rx="3" ry="1.7" fill="#f2a5a3" />
    </svg>
  );
}

export function CastCard({ title, name, photo, busy, primary, nameLabel, kind, animal, role, onName, onKind, onAnimal, onRole, onPhoto, onClear, onRemove }: {
  title: string;
  name: string;
  nameLabel: string;
  photo?: string;
  busy: boolean;
  primary?: boolean;
  kind: CharacterKind;
  animal?: AnimalSpecies;
  role?: string;
  onName: (name: string) => void;
  onKind: (kind: CharacterKind) => void;
  onAnimal: (species: AnimalSpecies) => void;
  onRole?: (role: string) => void;
  onPhoto: (file: File) => void;
  onClear: () => void;
  onRemove?: () => void;
}) {
  const [customRole, setCustomRole] = useState(Boolean(role && !relationships.some(({ roles }) => roles.includes(role))));
  const photoLabel = primary ? "صورة البطل" : `صورة ${title}`;

  return (
    <fieldset className="zz-id-card" data-primary={primary} data-kind={kind}>
      <legend className="sr-only">{title}</legend>
      <div className="zz-id-portrait-panel">
        {onRemove && <button type="button" className="zz-id-remove" aria-label={`حذف ${title}`} onClick={onRemove}><ZizouIcon name="close" size={17} /></button>}
        <label className="zz-id-portrait">
          {photo ? <Image unoptimized src={photo} width={180} height={180} alt={photoLabel} /> : <Avatar kind={kind} animal={animal} />}
          <span className="zz-id-camera"><ZizouIcon name={photo ? "refresh" : "plus"} size={17} /></span>
          <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`اختر ${photoLabel}`} onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) onPhoto(file);
          }} />
        </label>
        {photo && <button type="button" className="zz-id-clear" aria-label={`حذف ${photoLabel}`} onClick={onClear}><ZizouIcon name="trash" size={17} /></button>}
        <span className="sr-only" role="status">{busy ? "نجهّز الصورة…" : ""}</span>
      </div>
      <input className="zz-id-name" aria-label={nameLabel} autoComplete="off" maxLength={32} placeholder={primary ? "اسم البطل" : "اسم الشخصية"} value={name} onChange={(event) => onName(event.target.value)} />
      <div className="zz-id-kinds" role="group" aria-label="نوع الشخصية">
        {kinds.map(({ id, label }) => (
          <button type="button" key={id} aria-label={label} title={label} aria-pressed={kind === id} onClick={() => onKind(id)}><ZizouIcon name={id} size={33} /></button>
        ))}
      </div>
      {kind === "animal" && (
        <div className="zz-id-animals" role="group" aria-label="نوع الحيوان">
          {animalSpecies.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={animal === id} onClick={() => onAnimal(id)}>
              <Avatar kind="animal" animal={id} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
      {onRole && (
        <div className="zz-id-relationship">
          <select aria-label={`علاقة ${title} بالبطل`} value={customRole ? custom : role ?? ""} onChange={(event) => {
            const choice = event.target.value;
            setCustomRole(choice === custom);
            onRole(choice === custom ? "" : choice);
          }}>
            <option value="">العلاقة بالبطل</option>
            {relationships.map(({ group, roles }) => (
              <optgroup key={group} label={group}>{roles.map((label) => <option key={label}>{label}</option>)}</optgroup>
            ))}
            <option value={custom}>علاقة أخرى…</option>
          </select>
          {customRole && <input aria-label="اكتب العلاقة بالبطل" placeholder="مثلاً: ابن الأخت" value={role ?? ""} maxLength={32} onChange={(event) => onRole(event.target.value)} />}
        </div>
      )}
    </fieldset>
  );
}
