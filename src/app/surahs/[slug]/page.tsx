import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Character } from "@/components/brand/Character";
import { SpeechBubble } from "@/components/brand/Decor";
import { SurahReader } from "@/components/features/SurahReader";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { Planet } from "@/components/surahs/Planet";
import { SpaceBackdrop } from "@/components/surahs/SpaceBackdrop";
import { Glyph } from "@/components/ui/Glyph";
import { Note } from "@/components/ui/States";
import { journey, planetLooks, surahBySlug, surahSource, surahs, systemOf, toIndic, type Surah } from "@/data/surahs";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return surahs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const surah = surahBySlug((await params).slug);
  return { title: surah ? `سورة ${surah.name}` : "سورة" };
}

export default async function SurahPage({ params }: Props) {
  const surah = surahBySlug((await params).slug);
  if (!surah) notFound();
  const i = journey.indexOf(surah);
  const prev = journey[i - 1];
  const next = journey[i + 1];
  const sys = systemOf(surah.slug);

  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="relative overflow-hidden rounded-xl bg-navy-deep shadow-lift ring-4 ring-white/10 sm:rounded-2xl">
          <SpaceBackdrop moon={false} />
          <div className="relative px-4 pb-8 pt-5 sm:px-10 sm:pb-12 sm:pt-7">
            <Link
              href="/surahs"
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white pe-5 ps-3 font-display text-sm font-bold text-navy hover:bg-white"
            >
              <Glyph name="back" size={18} />
              العودة إلى {sys.name}
            </Link>

            {/* Landing: the surah's planet */}
            <header className="mt-4 grid items-center gap-2 sm:grid-cols-[auto_1fr_auto] sm:gap-8">
              <Planet look={planetLooks[surah.slug]} glow className="mx-auto w-36 animate-float sm:w-52" />
              <div className="text-center sm:text-start">
                <p className="eyebrow text-saffron">
                  {sys.name} · الكوكب {toIndic(sys.slugs.indexOf(surah.slug) + 1)} من {toIndic(sys.slugs.length)}
                </p>
                <h1 className="text-4xl text-cream sm:text-5xl lg:text-6xl">سورة {surah.name}</h1>
                <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {[surah.revelation, `${toIndic(surah.ayahs.length)} آيات`, `ترتيبها في المصحف ${toIndic(surah.number)}`].map((t) => (
                    <li key={t} className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-cream ring-1 ring-white/15">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="hidden items-end gap-1 lg:flex">
                <SpeechBubble tail="side" className="mb-24 max-w-44 text-base">
                  نقرأ، ثم نردّد، ثم نحفظ!
                </SpeechBubble>
                <Character id="noor" height={190} />
              </div>
            </header>

            <div className="mt-8">
              <SurahReader surah={surah} />
            </div>

            <nav aria-label="التنقل بين الكواكب" className="mt-10 grid grid-cols-2 gap-3">
              {prev ? <PlanetHop surah={prev} dir="prev" /> : <span />}
              {next ? <PlanetHop surah={next} dir="next" /> : null}
            </nav>
          </div>
        </div>

        <div className="mt-8 grid max-w-3xl gap-3">
          <Note>
            مصدر النص: {surahSource.text} (<bdi dir="ltr">{surahSource.url}</bdi>) دون تعديل.
          </Note>
          <Note>التلاوة الصوتية ستُضاف لاحقًا من تسجيلات معتمدة.</Note>
        </div>
      </PageBody>
    </SectionShell>
  );
}

function PlanetHop({ surah, dir }: { surah: Surah; dir: "prev" | "next" }) {
  return (
    <Link
      href={`/surahs/${surah.slug}`}
      className={`group flex items-center gap-3 rounded-full bg-white/8 p-2 ring-2 ring-white/10 transition-colors hover:bg-white/15 ${dir === "next" ? "flex-row-reverse justify-self-end ps-5" : "justify-self-start pe-5"}`}
    >
      <Planet look={planetLooks[surah.slug]} className="w-14 shrink-0 transition-transform duration-500 group-hover:rotate-12 sm:w-16" />
      <span className={dir === "next" ? "text-end" : "text-start"}>
        <span className="block text-xs text-[#c9c6f5]">{dir === "next" ? "الكوكب التالي" : "الكوكب السابق"}</span>
        <span className="font-display text-lg font-bold whitespace-nowrap text-cream"><span className="hidden sm:inline">سورة </span>{surah.name}</span>
      </span>
      <Glyph name={dir === "next" ? "forward" : "back"} size={20} className="text-saffron" />
    </Link>
  );
}
