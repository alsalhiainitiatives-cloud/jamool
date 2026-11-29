import Link from "next/link";
import { Glyph } from "@/components/ui/Glyph";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-6 inline-flex min-h-11 items-center gap-1 rounded-full bg-white pe-5 ps-3 font-display text-sm font-bold text-ink shadow-[0_4px_0_rgb(31_42_92/0.08)]">
      <Glyph name="back" size={18} />
      {label}
    </Link>
  );
}
