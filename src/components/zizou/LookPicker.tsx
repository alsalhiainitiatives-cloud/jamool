"use client";

import Image from "next/image";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";
import { audiences, styles, voices, type StoryOptions } from "@/lib/zizou/types";

export const pageLayouts = [
  { id: "spread", label: "صفحتان متقابلتان", icon: "story" },
  { id: "single", label: "صفحة واحدة", icon: "notebook" },
] as const;

export type PageLayout = (typeof pageLayouts)[number]["id"];

export function LookPicker({ options, change, layout, setLayout }: {
  options: StoryOptions;
  change: (patch: Partial<Pick<StoryOptions, "style" | "voice" | "audience">>) => void;
  layout: PageLayout;
  setLayout: (layout: PageLayout) => void;
}) {
  const style = styles.find(({ id }) => id === options.style)!;
  return (
    <>
      <div className="zz-look">
        <div className="zz-look-options">
          <fieldset className="zz-picks">
            <legend>أسلوب الرسم</legend>
            <div className="zz-art-styles">
              {styles.map(({ id, label }) => (
                <button type="button" key={id} aria-pressed={style.id === id} onClick={() => change({ style: id })}>
                  <Image src={`/assets/zizou-journey/styles/${id}.webp`} alt="" width={480} height={480} sizes="74px" />
                  <span>{label}</span>
                  {style.id === id && <Glyph name="check" size={18} />}
                </button>
              ))}
            </div>
          </fieldset>
          {options.mode !== "film" && (
            <fieldset className="zz-picks">
              <legend>شكل الصفحات</legend>
              <div className="zz-layout-picks">
                {pageLayouts.map(({ id, label, icon }) => (
                  <button type="button" key={id} aria-pressed={layout === id} onClick={() => setLayout(id)}><CartoonIcon name={icon} size={32} />{label}</button>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        <figure className="zz-look-preview" data-layout={layout} data-film={options.mode === "film"}>
          <div className="zz-preview-sheet">
            <div className="zz-preview-picture">
              <Image key={style.id} src={`/assets/zizou-journey/styles/${style.id}.webp`} alt={`معاينة بأسلوب ${style.label}`} width={480} height={480} sizes="(max-width: 620px) 74vw, 390px" />
            </div>
            {options.mode !== "film" && <div className="zz-preview-prose"><p>فانوس في الحديقة</p><span>حمل الأرنب فانوسه الصغير، ومشى نحو الجسر. كانت الأزهار تضيء طريقه.</span></div>}
          </div>
          <figcaption>{style.label}{options.mode !== "film" && <span>{pageLayouts.find(({ id }) => id === layout)?.label}</span>}</figcaption>
        </figure>
      </div>
      <div className="zz-fields">
        <fieldset className="zz-picks"><legend>صوت الراوي</legend><div>
          {voices.map(({ id, label }) => <button type="button" key={id} aria-pressed={options.voice === id} onClick={() => change({ voice: id })}><CartoonIcon name="audio" size={30} />{label}</button>)}
        </div></fieldset>
        <fieldset className="zz-picks"><legend>عمر القارئ</legend><div>
          {audiences.map(({ id, label }) => <button type="button" key={id} aria-pressed={options.audience === id} onClick={() => change({ audience: id })}>{label}</button>)}
        </div></fieldset>
      </div>
    </>
  );
}
