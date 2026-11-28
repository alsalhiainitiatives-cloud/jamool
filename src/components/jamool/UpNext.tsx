import Image from "next/image";
import Link from "next/link";
import { Character } from "@/components/brand/Character";
import { library, type LibraryItem } from "@/data/jamool-library";
import { cn } from "@/lib/cn";
import { KidIcon } from "./KidIcons";

export function MiniThumb({ item, className }: { item: LibraryItem; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden", className)} style={"from" in item.thumb ? { background: `radial-gradient(110% 90% at 50% 10%, ${item.thumb.from} 0%, ${item.thumb.to} 100%)` } : undefined}>
      {"src" in item.thumb ? (
        <Image src={item.thumb.src} alt="" fill sizes="200px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <span className="absolute inset-x-0 bottom-0 top-[8%] flex justify-center">
          <Character id={item.hero} decorative sizes="160px" className="!h-full !w-auto" />
        </span>
      )}
      <span dir="ltr" className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 text-xs font-bold text-white">
        {item.badge}
      </span>
    </span>
  );
}

/** "Up next": other things in Jamool's world, newest kinds mixed in. */
export function UpNext({ current, dark }: { current: string; dark?: boolean }) {
  const items = library.filter((it) => it.id !== current).slice(0, 8);
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it.id}>
          <Link href={it.href} className={cn("kid-tab group flex items-center gap-3 rounded-2xl p-2 transition-colors", dark ? "hover:bg-white/10" : "hover:bg-white")}>
            <MiniThumb item={it} className="aspect-[16/10] w-40 shrink-0 rounded-xl" />
            <span className="min-w-0 flex-1">
              <span className={cn("line-clamp-2 text-base font-bold leading-snug", dark ? "text-white" : "text-[#2a1d0c]")}>{it.title}</span>
              <span className="mt-1 block size-8">
                <KidIcon id={it.kind} on />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
