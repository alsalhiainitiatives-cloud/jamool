"use client";

import Image from "next/image";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";
import { audiences, styles, voices, type StoryOptions } from "@/lib/zizou/types";
import "./LookPicker.css";

export const pageLayouts = [
  { id: "spread", label: "صفحتان متقابلتان", icon: "story" },
  { id: "single", label: "صفحة واحدة", icon: "notebook" },
] as const;

export type PageLayout = (typeof pageLayouts)[number]["id"];
type DrawingStyle = StoryOptions["style"];

function portrait(style: DrawingStyle) {
  return `/assets/zizou-journey/portraits/${style}.webp`;
}

export function ArtPicker({ style, onChange }: { style: DrawingStyle; onChange: (style: DrawingStyle) => void }) {
  const selected = styles.find(({ id }) => id === style)!;

  return (
    <div className="zz-gallery">
      <fieldset className="zz-gallery-list">
        <legend className="sr-only">أسلوب الرسم</legend>
        {styles.map(({ id, label }) => (
          <button type="button" key={id} aria-pressed={id === style} onClick={() => onChange(id)}>
            <Image src={portrait(id)} alt="" width={500} height={500} sizes="(max-width: 670px) 30vw, 168px" />
            <span>{label}</span>
            {id === style && <span className="zz-look-check"><Glyph name="check" size={16} /></span>}
          </button>
        ))}
      </fieldset>
      <figure className="zz-artwork">
        <div className="zz-artwork-image">
          <Image key={style} src={portrait(style)} alt={`أرنب على خلفية بيضاء بأسلوب ${selected.label}`} width={500} height={500} sizes="(max-width: 670px) 85vw, 410px" />
        </div>
        <figcaption>{selected.label}</figcaption>
      </figure>
    </div>
  );
}

export function LookPicker({ options, change, layout, setLayout }: {
  options: StoryOptions;
  change: (patch: Partial<Pick<StoryOptions, "voice" | "audience">>) => void;
  layout: PageLayout;
  setLayout: (layout: PageLayout) => void;
}) {
  const film = options.mode === "film";
  return (
    <div className="zz-edition" data-film={film}>
      {!film && (
        <fieldset className="zz-edition-layout">
          <legend>شكل الصفحات</legend>
          <div className="zz-layout-designs">
            {pageLayouts.map(({ id, label }) => (
              <button type="button" key={id} aria-pressed={id === layout} onClick={() => setLayout(id)}>
                <span className="zz-layout-mock" data-layout={id} aria-hidden="true">
                  <span className="zz-layout-picture"><Image src={portrait(options.style)} alt="" width={500} height={500} sizes="85px" /></span>
                  <span className="zz-layout-lines"><i /><i /><i /></span>
                </span>
                <span>{label}</span>
                {id === layout && <span className="zz-look-check"><Glyph name="check" size={16} /></span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="zz-edition-controls">
        <fieldset className="zz-edition-picks">
          <legend>الصوت</legend>
          <div>
            {voices.map(({ id, label }) => <button type="button" key={id} aria-pressed={options.voice === id} onClick={() => change({ voice: id })}><CartoonIcon name="audio" size={39} />{label}</button>)}
          </div>
        </fieldset>
        <fieldset className="zz-edition-picks">
          <legend>العمر</legend>
          <div>
            {audiences.map(({ id, label }) => <button type="button" key={id} aria-pressed={options.audience === id} onClick={() => change({ audience: id })}>{label}</button>)}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
