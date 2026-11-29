"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Character } from "@/components/brand/Character";
import { CartoonIcon, type CartoonIconName } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";
import { cn } from "@/lib/cn";
import { useInView } from "./fx";
import "./ZizouStudio.css";

const pages = [
  { img: "forest", line: "وقف البطل في الغابة السحرية…" },
  { img: "dragons", line: "والتقى بتنّين صغير ودود." },
  { img: "boat", line: "وأبحر تحت ضوء القمر." },
  { img: "cave", line: "حتى وجد كهف الكنوز!" },
];

const formats = [
  { anchor: "personal", label: "أنت البطل", icon: "heroStory" },
  { anchor: "create", label: "قصة من خيالك", icon: "imagination" },
  { anchor: "film", label: "فيلمك القصصي", icon: "storyFilm" },
] satisfies { anchor: string; label: string; icon: CartoonIconName }[];

export function ZizouStudio() {
  const [screen, seen] = useInView<HTMLDivElement>("0px");
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopForReducedMotion = () => {
      if (motion.matches) setPlaying(false);
    };
    setPlaying(!motion.matches);
    motion.addEventListener("change", stopForReducedMotion);
    return () => motion.removeEventListener("change", stopForReducedMotion);
  }, []);

  useEffect(() => {
    if (!seen || !playing) return;
    const timer = window.setTimeout(() => setPage((current) => (current + 1) % pages.length), 5200);
    return () => window.clearTimeout(timer);
  }, [page, playing, seen]);

  return (
    <section id="zizou-studio" aria-labelledby="zizou-studio-title" className="py-12 sm:py-20">
      <div className="container-page">
        <div className="zs-layout">
          <h2 id="zizou-studio-title" className="zs-title">
            قصتك <span>بطلها أنت</span>
          </h2>

          <div className="zs-guide">
            <Character id="zizou" decorative sizes="(min-width: 900px) 260px, (min-width: 640px) 140px, 85px" className="zs-character" />
          </div>

          <div ref={screen} className="zs-tablet" role="group" aria-label="معاينة حكاية زيزو">
            <div className="zs-display">
              <div className="zs-illustration" aria-hidden="true">
                {pages.map((scene, index) => (
                  <Image
                    key={scene.img}
                    src={`/assets/zizou-story/${scene.img}.webp`}
                    alt=""
                    fill
                    sizes="(min-width: 900px) 670px, calc(100vw - 4rem)"
                    className={cn("object-contain transition-opacity duration-700 motion-reduce:transition-none", page === index ? "opacity-100" : "opacity-0")}
                  />
                ))}
              </div>
              <div className="zs-reader">
                <p className="zs-caption" aria-live={playing ? "off" : "polite"}>{pages[page].line}</p>
                <div className="zs-controls">
                  <button
                    type="button"
                    className="zs-play"
                    aria-label={playing ? "إيقاف تقليب الحكاية" : "تشغيل تقليب الحكاية"}
                    onClick={() => setPlaying((current) => !current)}
                  >
                    {playing ? (
                      <span className="zs-pause" aria-hidden="true" />
                    ) : <Glyph name="play" size={18} />}
                  </button>
                  <div className="zs-pages" role="group" aria-label="مشاهد الحكاية">
                    {pages.map((scene, index) => (
                      <button
                        key={scene.img}
                        type="button"
                        aria-label={`المشهد ${(index + 1).toLocaleString("ar-SA")}`}
                        aria-current={page === index ? "step" : undefined}
                        onClick={() => {
                          setPlaying(false);
                          setPage(index);
                        }}
                      />
                    ))}
                  </div>
                  <span className="zs-count" aria-hidden="true" dir="ltr">
                    <span>{(page + 1).toLocaleString("ar-SA")}</span>
                    <span>/</span>
                    <span>{pages.length.toLocaleString("ar-SA")}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <nav className="zs-formats" aria-label="طرق صنع الحكاية">
            {formats.map(({ anchor, label, icon }) => (
              <Link key={anchor} href={`/ai#${anchor}`} className="zs-format" data-format={anchor}>
                <CartoonIcon name={icon} className="zs-format-art" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
