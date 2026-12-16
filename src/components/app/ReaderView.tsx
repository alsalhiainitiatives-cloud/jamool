"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/jamool/icons";
import { characterImages } from "@/lib/brand-assets";
import { completeActivity } from "@/lib/progress";
import { useArabicSpeech } from "@/lib/speech";
import type { Story } from "@/data/stories";
import { Confetti, StarIcon, digits } from "./parts";
import { buddyInfo, rememberRecent } from "./state";

export function ReaderView({ story }: { story: Story }) {
  const [i, setI] = useState(0);
  const [burst, setBurst] = useState(0);
  const speech = useArabicSpeech();
  const last = story.pages.length;
  const atEnd = i === last;
  const b = buddyInfo[story.hero];
  const hero = characterImages[story.hero];

  useEffect(() => {
    rememberRecent({ title: story.title, href: `/app/story/${story.slug}`, kind: "story" });
  }, [story]);

  useEffect(() => {
    if (!atEnd) return;
    if (completeActivity(`story:${story.slug}`, 2)) setBurst((n) => n + 1);
    speech.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atEnd, story.slug]);

  useEffect(() => () => speech.stop(), [speech]);

  const go = (d: number) => {
    speech.stop();
    setI((v) => Math.min(last, Math.max(0, v + d)));
  };

  return (
    <div className="k-read" style={{ ["--soft" as string]: b.soft, ["--c" as string]: b.color, ["--cd" as string]: b.deep, ["--sky" as string]: story.cover.sky, ["--ground" as string]: story.cover.ground, ["--orb" as string]: story.cover.orb }}>
      <Confetti run={burst} />
      <div className="k-read-top">
        <Link href="/app/library" className="k-round" aria-label="إغلاق القصة">
          <Icon name="close" size={30} />
        </Link>
        <div className="k-prog" aria-label={`الصفحة ${digits(Math.min(i + 1, last))} من ${digits(last)}`}>
          {story.pages.map((_, k) => (
            <i key={k} className={k <= i ? "on" : ""} />
          ))}
        </div>
        <button className="k-round" onClick={() => (speech.speaking ? speech.stop() : atEnd ? speech.speak(story.lesson) : speech.speak(story.pages[i]))} disabled={!speech.available} aria-label={speech.speaking ? "إيقاف القراءة" : "اقرأ لي"} title={speech.available ? "" : "لا يتوفر صوت عربي على هذا الجهاز"}>
          <Icon name={speech.speaking ? "mute" : "speaker"} size={32} />
        </button>
      </div>

      <div className="k-scene" aria-hidden={!story.cover.image}>
        {story.cover.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="photo" src={story.cover.image.src} alt={story.cover.image.alt} />
        ) : (
          <>
            <span className="orb" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero" src={hero.src} alt="" width={hero.width} height={hero.height} />
          </>
        )}
      </div>

      <div className="k-page">
        {atEnd ? (
          <div className="k-end">
            <h1>{story.title}</h1>
            <div className="k-earn" aria-label="حصلت على نجمتين">
              <StarIcon size={64} />
              <StarIcon size={64} />
            </div>
            <div className="lesson">{story.lesson}</div>
            <Link href="/app/library" className="k-btn block">قصة أخرى</Link>
            <button className="k-btn ghost block" onClick={() => setI(0)}>
              <Icon name="replay" size={34} /> اقرأ من جديد
            </button>
          </div>
        ) : (
          <>
            <h1>{story.title}</h1>
            <p className="text" key={i}>{story.pages[i]}</p>
            <div className="k-ctrl">
              <button className="k-round big" onClick={() => go(-1)} disabled={i === 0} aria-label="الصفحة السابقة">
                <Icon name="prev" size={46} />
              </button>
              <button className="k-btn" onClick={() => go(1)} style={{ flex: 1 }}>
                {i === last - 1 ? "النهاية" : "التالي"}
                <Icon name="next" size={34} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
