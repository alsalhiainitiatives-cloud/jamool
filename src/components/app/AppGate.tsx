"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Setup } from "./Setup";
import { Splash } from "./Splash";
import { Welcome } from "./Welcome";
import { CinematicOnboarding } from "./CinematicOnboarding";
import { useProfile } from "./state";

const SPLASH = "jamool.app.splash";
const WELCOMED = "jamool.app.welcomed";

/** Splash → opening film (first run; slide tour if it can't play) → who are you (first run) → the app. */
export function AppGate({ children }: { children: ReactNode }) {
  const { ready, profile } = useProfile();
  const [splash, setSplash] = useState<"show" | "bye" | "off">("show");
  const [welcomed, setWelcomed] = useState<boolean | null>(null);
  const [slides, setSlides] = useState(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem("jamool.app-mode", "1");
      document.documentElement.dataset.app = "1";
      setWelcomed(window.localStorage.getItem(WELCOMED) === "1");
      if (window.sessionStorage.getItem(SPLASH) === "1") return setSplash("off");
      window.sessionStorage.setItem(SPLASH, "1");
    } catch {
      setWelcomed(true);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setSplash("bye"), reduce ? 900 : 2200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (splash !== "bye") return;
    const t = window.setTimeout(() => setSplash("off"), 420);
    return () => window.clearTimeout(t);
  }, [splash]);

  const finishTour = () => {
    try {
      window.localStorage.setItem(WELCOMED, "1");
    } catch {
      /* ignore */
    }
    setWelcomed(true);
  };

  const tour = slides ? <Welcome onDone={finishTour} /> : <CinematicOnboarding active={splash !== "show"} onDone={finishTour} onFail={() => setSlides(true)} />;
  const body = !ready || welcomed === null ? null : profile ? children : welcomed ? <Setup /> : tour;
  return (
    <>
      {body}
      {splash !== "off" || !ready ? <Splash leaving={splash === "bye"} onTap={() => setSplash("bye")} /> : null}
    </>
  );
}
