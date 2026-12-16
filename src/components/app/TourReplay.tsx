"use client";

import { useRouter } from "next/navigation";
import { CinematicOnboarding } from "./CinematicOnboarding";

/** Watch the opening film again from inside the app (Me → "إعادة مشاهدة الجولة"). */
export function TourReplay() {
  const router = useRouter();
  return <CinematicOnboarding replay onDone={() => router.replace("/app/me")} onFail={() => router.replace("/app/me")} />;
}
