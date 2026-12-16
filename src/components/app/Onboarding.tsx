"use client";

import Image from "next/image";
import { useState } from "react";
import { brand, characterImages, type CharacterId } from "@/lib/brand-assets";
import { Hills } from "./parts";
import { ageChoices, buddyInfo, saveProfile, type AgeChoice } from "./state";

const ids: CharacterId[] = ["maha", "thaloob", "jamool", "zizou", "noor"];

/**
 * Three calm steps, one idea each: hello, who are you, who is your buddy.
 * (The old intro had four crowded slides.)
 */
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [age, setAge] = useState<AgeChoice>("6-8");
  const [buddy, setBuddy] = useState<CharacterId>("jamool");

  const finish = (skip = false) =>
    saveProfile({ name: skip ? "" : name.trim().slice(0, 14), age: skip ? "6-8" : age, buddy: skip ? "jamool" : buddy });

  return (
    <div className="k-onb">
      {step === 0 ? (
        <button className="k-btn ghost skip" style={{ minHeight: 46, padding: "0 20px", fontSize: "1.1rem" }} onClick={() => finish(true)}>
          تخطّي
        </button>
      ) : null}

      <div className="k-onb-stage">
        <div className="k-cloud c1" aria-hidden />
        <div className="k-cloud c2" aria-hidden />
        {step === 0 ? (
          <Image className="k-splash-logo" src={brand.logo.src} alt="جمّول" width={brand.logo.width} height={brand.logo.height} priority />
        ) : null}

        {step === 0 ? (
          <div className="k-lineup">
            {(["maha", "thaloob", "jamool", "zizou", "noor"] as CharacterId[]).map((id) => (
              <Image key={id} src={characterImages[id].src} alt="" width={characterImages[id].width} height={characterImages[id].height} priority sizes="160px" />
            ))}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="k-pickbig" style={{ height: 210 }}>
            <Image src={characterImages[buddy].src} alt="" width={characterImages[buddy].width} height={characterImages[buddy].height} priority />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="k-pickbig" key={buddy}>
            <Image src={characterImages[buddy].src} alt={buddyInfo[buddy].name} width={characterImages[buddy].width} height={characterImages[buddy].height} priority />
          </div>
        ) : null}
        <Hills />
      </div>

      <div className="k-onb-panel">
        <div className="k-steps" aria-hidden>
          {[0, 1, 2].map((i) => (
            <i key={i} className={i === step ? "on" : ""} />
          ))}
        </div>

        {step === 0 ? (
          <>
            <div>
              <h1>أهلًا بك في عالم جمّول!</h1>
              <p>قصص وألعاب وحروف ومغامرات، كلّها في مكان واحد.</p>
            </div>
            <button className="k-btn block" onClick={() => setStep(1)}>
              هيا نبدأ
            </button>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <div>
              <h1>ما اسمك؟</h1>
            </div>
            <input
              className="k-input"
              value={name}
              maxLength={14}
              placeholder="اكتب اسمك"
              aria-label="اسم الطفل"
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
            <p>كم عمرك؟</p>
            <div className="k-ages" role="group" aria-label="العمر">
              {ageChoices.map((a) => (
                <button key={a.value} className="k-age" aria-pressed={age === a.value} onClick={() => setAge(a.value)}>
                  {a.label}
                  <small>سنوات</small>
                </button>
              ))}
            </div>
            <button className="k-btn block" onClick={() => setStep(2)}>
              التالي
            </button>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div>
              <h1>اختر صديقك</h1>
              <p>{buddyInfo[buddy].line}</p>
            </div>
            <div className="k-pickrow" role="group" aria-label="اختيار الصديق">
              {ids.map((id) => (
                <button key={id} aria-pressed={buddy === id} aria-label={buddyInfo[id].name} onClick={() => setBuddy(id)} style={{ ["--av" as string]: buddyInfo[id].soft, ["--avd" as string]: buddyInfo[id].color }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={characterImages[id].src} alt="" width={characterImages[id].width} height={characterImages[id].height} />
                </button>
              ))}
            </div>
            <button className="k-btn block" onClick={() => finish()}>
              ابدأ المغامرة
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
