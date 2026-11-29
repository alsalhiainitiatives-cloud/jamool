"use client";

import { useEffect } from "react";
import { playIconFeedback } from "@/lib/icon-feedback";

export function IconFeedback() {
  useEffect(() => {
    function activate(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const action = event.target.closest<HTMLElement>('button:not(:disabled), a[href]');
      if (action && action.getAttribute("aria-disabled") !== "true") playIconFeedback(action);
    }
    document.addEventListener("click", activate, true);
    return () => document.removeEventListener("click", activate, true);
  }, []);
  return null;
}
