import { WorldIcon } from "@/components/ui/WorldIcon";
import type { Metadata } from "next";
import { Character } from "@/components/brand/Character";
import { SectionShell } from "@/components/layout/Shell";
import { NoorWheel } from "@/components/surahs/NoorWheel";
import { SpaceBackdrop } from "@/components/surahs/SpaceBackdrop";
import { BackPill } from "@/components/surahs/SpaceStage";

export const metadata: Metadata = { title: "عالم نور" };

export default function NoorPage() {
  return (
    <SectionShell section="surahs">
      <section aria-label="عالم نور" className="stage-h relative isolate flex flex-col overflow-hidden bg-navy-deep">
        <SpaceBackdrop moon={false} />
        <div className="safe-x relative z-10 pt-4 sm:pt-6">
          <BackPill href="/#sections" label="كل الأقسام" />
        </div>
        <div className="safe-x safe-b relative flex flex-1 flex-col-reverse items-center justify-center gap-2 md:flex-row md:gap-[6vw]">
          {/* Noor stands beside the wheel and presents it */}
          <div className="relative shrink-0 animate-float md:pb-[8vh]">
            <span aria-hidden className="absolute inset-[-10%] rounded-full bg-[radial-gradient(circle,#8d6be855_0%,#8d6be800_65%)] motion-safe:animate-sun" />
            <Character id="noor" height={300} priority flip className="relative !h-[clamp(7rem,18svh,11rem)] !w-auto md:!h-[clamp(14rem,48svh,30rem)]" />
          </div>
          <NoorWheel icons={icons} />
        </div>
      </section>
    </SectionShell>
  );
}

const icons = {
  tardeed: <WorldIcon name="headphones" size="1em" />,
  tasmee: <WorldIcon name="mic" size="1em" />,
  letters: <span className="font-display font-extrabold">أ ب</span>,
  numbers: <span className="font-display font-extrabold">١٢٣</span>,
};
