import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { PageBody, SectionHeading, SectionShell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { categoryLabel, gameBySlug, games } from "@/data/games";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return games.filter((g) => !g.href).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: gameBySlug((await params).slug)?.title ?? "لعبة" };
}

export default async function GamePage({ params }: Props) {
  const game = gameBySlug((await params).slug);
  if (!game) notFound();

  return (
    <SectionShell section="games">
      <PageHero section="games" title={game.title} lead={game.blurb} back={{ href: "/games", label: "كل الألعاب" }}>
        <ul className="flex flex-wrap gap-2 font-display text-sm font-bold text-accent-text">
          {game.categories.map((c) => (
            <li key={c} className="rounded-full bg-white px-4 py-1.5">{categoryLabel(c)}</li>
          ))}
          <li className="rounded-full bg-white px-4 py-1.5">{game.ages}</li>
          {game.skills.map((s) => (
            <li key={s} className="rounded-full bg-white px-4 py-1.5">
              {s}
            </li>
          ))}
        </ul>
      </PageHero>
      <PageBody>
        {(
          <>
            <SectionHeading center title="هذه اللعبة قيد الإعداد" />
            <EmptyState character="thaloob" title="ثعلوب ما زال يجهّزها" action={<Button href="/games/treasure">العب «سر الكنز المفقود» الآن</Button>}>
              لم تُنشر هذه اللعبة بعد. نعرضها هنا لتتعرف على ما نخطط له فقط.
            </EmptyState>
          </>
        )}
      </PageBody>
    </SectionShell>
  );
}
