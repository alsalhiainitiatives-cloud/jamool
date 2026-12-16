"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { brand } from "@/lib/brand-assets";
import { Onboarding } from "./Onboarding";
import { useProfile } from "./state";

/** Shows the first-run steps until the child has a profile, then the app. */
export function AppGate({ children }: { children: ReactNode }) {
  const { ready, profile } = useProfile();
  useEffect(() => {
    try {
      window.sessionStorage.setItem("jamool.app-mode", "1");
    } catch {
      /* ignore */
    }
  }, []);
  if (!ready)
    return (
      <div className="k-wake">
        <Image src={brand.logo.src} alt="جمّول" width={brand.logo.width} height={brand.logo.height} priority />
      </div>
    );
  if (!profile) return <Onboarding />;
  return <>{children}</>;
}
