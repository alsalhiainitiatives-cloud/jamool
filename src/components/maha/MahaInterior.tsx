import Image from "next/image";
import { BackArrow, SoftRound } from "./Scene";
import "./maha-interior.css";

export function MahaInteriorHeader({ title, hint, art, back = "/art" }: {
  title: string;
  hint?: string;
  art?: "studio" | "garden";
  back?: string;
}) {
  return (
    <header className={art ? "maha-intro maha-intro--" + art : "maha-intro maha-intro--plain"}>
      <div>
        <SoftRound href={back} label={back === "/values" ? "حديقة القيم" : back === "/art/studio" ? "مرسم مها" : "عالم مها"}><BackArrow /></SoftRound>
        <h1>{title}</h1>
        {hint ? <p>{hint}</p> : null}
      </div>
      {art ? <Image src={`/assets/maha3d/modern/${art}.webp`} alt="" width={720} height={art === "studio" ? 692 : 621} sizes="(min-width: 640px) 320px, 38vw" className="maha-intro-art" priority /> : null}
    </header>
  );
}
