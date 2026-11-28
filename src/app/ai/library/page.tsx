import type { Metadata } from "next";
import { LibraryEditor } from "@/components/zizou/LibraryEditor";
import "../zizou.css";

export const metadata: Metadata = {
  title: "تحرير مكتبة زيزو",
  robots: { index: false, follow: false },
};

export default function ZizouLibraryPage() {
  return (
    <div className="zz-page zz-admin">
      <section className="zz-workshop zz-width" aria-labelledby="zizou-library-title">
        <header className="zz-workshop-title">
          <div><span className="zz-kicker">فريق التحرير</span><h2 id="zizou-library-title">إضافة قصة إلى مكتبة زيزو</h2></div>
        </header>
        <LibraryEditor />
      </section>
    </div>
  );
}
