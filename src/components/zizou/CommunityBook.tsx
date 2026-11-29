"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/creative/api";
import { readStoryBook } from "@/lib/zizou/books";
import { StoryResult } from "./StoryResult";

export function CommunityBook({ id }: { id: string }) {
  const session = useSession();
  const authReady = session !== undefined;
  const user = session?.user.id;
  const [book, setBook] = useState<Awaited<ReturnType<typeof readStoryBook>>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    let stale = false;
    setBook(undefined);
    setFailed(false);
    readStoryBook(id).then((result) => { if (!stale) setBook(result); }).catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [authReady, id, user]);

  return (
    <div className="zz-width py-8">
      <Link className="zz-text-button" href="/stories">‹ مكتبة جمّول</Link>
      {book ? (
        <StoryResult key={id} story={book.story} media={book.media} layout={book.layout} mode="original" demo={false} readOnly />
      ) : <p role="status">{failed ? "تعذّر فتح الكتاب الآن." : book === null ? "هذه الحكاية غير متاحة." : "نفتح الكتاب…"}</p>}
    </div>
  );
}
