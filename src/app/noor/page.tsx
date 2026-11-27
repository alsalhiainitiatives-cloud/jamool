import type { Metadata } from "next";
import { Character } from "@/components/brand/Character";
import { PageBody, SectionShell } from "@/components/layout/Shell";
import { NoorWheel } from "@/components/surahs/NoorWheel";
import { SpaceBackdrop } from "@/components/surahs/SpaceBackdrop";
import { BackPill } from "@/components/surahs/SpaceStage";

export const metadata: Metadata = { title: "عالم نور" };

export default function NoorPage() {
  return (
    <SectionShell section="surahs">
      <PageBody className="pt-6 sm:pt-8">
        <div className="mb-4">
          <BackPill href="/#sections" label="كل الأقسام" />
        </div>

        <section aria-label="عالم نور" className="relative overflow-hidden rounded-[2rem] bg-navy-deep px-4 pb-10 pt-8 shadow-lift ring-4 ring-white/10 sm:rounded-[2.5rem] sm:px-10 sm:pb-12">
          <SpaceBackdrop moon={false} />
          <div className="relative flex flex-col-reverse items-center gap-2 md:flex-row md:items-end md:justify-center md:gap-10">
            {/* Noor stands beside the wheel and presents it */}
            <div className="relative mt-4 shrink-0 animate-float md:mt-0 md:pb-24">
              <span aria-hidden className="absolute inset-[-10%] rounded-full bg-[radial-gradient(circle,#8d6be855_0%,#8d6be800_65%)] motion-safe:animate-sun" />
              <Character id="noor" height={300} priority flip className="relative !h-40 !w-auto sm:!h-56 md:!h-[22rem]" />
            </div>
            <NoorWheel icons={icons} />
          </div>
        </section>
      </PageBody>
    </SectionShell>
  );
}

const icons = {
  tardeed: (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="4.5" height="7" rx="2" fill="currentColor" />
      <rect x="16.5" y="13" width="4.5" height="7" rx="2" fill="currentColor" />
    </svg>
  ),
  tasmee: (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  ),
  letters: <span className="font-display font-extrabold">أ ب</span>,
  numbers: <span className="font-display font-extrabold">١٢٣</span>,
};
