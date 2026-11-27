"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

/** Same key as the recitation page: one notice covers every microphone feature. */
const KEY = "jamool.mic-notice.v1";

function seen() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Shows a short parent notice before the microphone is first used, then
 * runs `start`. Returns the gate function and the dialog element to render.
 */
export function useMicConsent(onDecline?: () => void) {
  const [pending, setPending] = useState<(() => void) | null>(null);

  const gate = useCallback((start: () => void) => {
    if (seen()) start();
    else setPending(() => start);
  }, []);

  const dialog = (
    <Dialog open={pending !== null} onClose={() => setPending(null)} title="قبل أن نستخدم الميكروفون">
      <div className="grid gap-3 text-navy">
        <p className="font-display text-xl font-bold">قبل أن نستخدم الميكروفون 🎤</p>
        <p>ليعرف جمّول ما تقوله، يستخدم خدمة التعرّف على الكلام في متصفحك، وقد يرسل المتصفح الصوت إلى خدمته (مثل Google أو Apple) ليحوّله إلى كلمات.</p>
        <p>جمّول لا يسجّل الصوت ولا يحفظه. يُرجى أن يكون أحد الوالدين قريبًا عند الاستخدام الأول.</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button
            variant="accent"
            onClick={() => {
              try {
                window.localStorage.setItem(KEY, "1");
              } catch {
                /* storage blocked */
              }
              const run = pending;
              setPending(null);
              run?.();
            }}
          >
            موافق، لنبدأ
          </Button>
          <Button
            variant="soft"
            onClick={() => {
              setPending(null);
              onDecline?.();
            }}
          >
            دون ميكروفون
          </Button>
        </div>
      </div>
    </Dialog>
  );

  return { gate, dialog };
}
