import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Glyph } from "@/components/ui/Glyph";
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
      <section className="zz-hero" aria-labelledby="zizou-title">
        <Image className="zz-hero-backdrop" fill preload sizes="100vw" src="/assets/zizou-story/forest.webp" alt="" />
        <div className="zz-hero-wash" />
        <div className="zz-hero-inner zz-width">
          <div className="zz-hero-copy">
            <span className="zz-hero-label"><Glyph name="sparkle" size={15} /> عالم زيزو</span>
            <h1 id="zizou-title">كل حكاية تبدأ<br />بـ<span>«تخيّل لو…»</span></h1>
            <p>ابتكر قصة مصوّرة، وكن بطل حكاية من مكتبة الكتّاب، أو حوّل خيالك إلى فيلم يرويه الصوت الذي تختاره.</p>
            <a className="zz-btn zz-btn-primary" href="#paths">اختر حكايتك <Glyph name="forward" /></a>
          </div>
          <div className="zz-hero-character">
            <Image src="/assets/characters/zizou.webp" alt="زيزو" width={410} height={480} priority />
          </div>
        </div>
      </section>
      <ZizouWorkshop enabled={generationEnabled()} />
      <div className="zz-width zz-bottom"><Link href="/stories"><Glyph name="back" size={17} /> مكتبة جمّول للقصص</Link></div>
    </div>
  );
}
