import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { Planet } from "@/components/surahs/Planet";
import { SpaceBackdrop } from "@/components/surahs/SpaceBackdrop";
import { Glyph } from "@/components/ui/Glyph";
import { noorGalaxies } from "@/data/noor";

export const metadata: Metadata = { title: "عالم نور" };

export default function NoorPage() {
  return (
    <SectionShell section="surahs">
      <PageHero
        section="surahs"
        guide="noor"
        title="عالم نور"
        lead="أربع مجرّات: نردّد الآيات ونسمّعها، ونتعرّف على أحرف الهجاء والأعداد."
        greeting="أنا نور! اختر مجرّة ولنطِر معًا."
      />
      <PageBody className="pt-4 sm:pt-6">
        <section aria-label="مجرّات نور" className="relative overflow-hidden rounded-xl bg-navy-deep p-4 shadow-lift ring-4 ring-white/10 sm:rounded-2xl sm:p-8">
          <SpaceBackdrop moon={false} />
          <ul className="relative grid gap-4 sm:grid-cols-2 sm:gap-6">
            {noorGalaxies.map((g, i) => (
              <li key={g.id}>
                <Link
                  href={g.href}
                  className="group flex h-full items-center gap-4 rounded-xl bg-white/[0.06] p-4 ring-2 ring-white/10 backdrop-blur-[2px] transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-white/[0.11] sm:flex-col sm:p-6 sm:text-center"
                >
                  <Planet
                    look={g.look}
                    glow
                    className="w-24 shrink-0 transition-transform duration-700 ease-[var(--ease-bounce)] group-hover:scale-110 group-hover:rotate-6 sm:w-40"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="eyebrow block text-saffron">{g.tagline}</span>
                    <span className="block font-display text-2xl font-bold text-cream sm:text-3xl">{g.name}</span>
                    <span className="mt-1 block text-[#c9c6f5]">{g.description}</span>
                    <span className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-saffron px-5 font-display font-bold text-navy shadow-[0_4px_0_#d9942a]">
                      {i < 2 ? "ابدأ" : "انطلق"}
                      <Glyph name="forward" size={18} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </PageBody>
    </SectionShell>
  );
}
