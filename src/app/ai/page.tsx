import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { ZizouWorkshop } from "@/components/zizou/ZizouWorkshop";
import { generationEnabled } from "@/lib/zizou/generate";
import "./zizou.css";

export const metadata: Metadata = {
  title: "عالم زيزو | استوديو الحكايات",
  description: "اصنع قصة مصوّرة، وكن بطل قصة من مكتبة الكتّاب، أو حوّل خيالك إلى فيلم قصصي مع زيزو.",
};

export default async function AiPage() {
  await connection();
  return (
    <div className="zz-page">
      <ZizouWorkshop enabled={generationEnabled()} />
      <div className="zz-width zz-bottom"><Link href="/stories"><ZizouIcon name="back" size={17} /> مكتبة جمّول للقصص</Link></div>
    </div>
  );
}
