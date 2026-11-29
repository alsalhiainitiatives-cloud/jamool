"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CartoonIcon } from "@/components/ui/CartoonIcon";
import { Glyph } from "@/components/ui/Glyph";
import { audiences, styles, voices, type CatalogItem, type SceneMedia, type StoryOptions, type ZizouMode, type ZizouStory } from "@/lib/zizou/types";
import { StoryResult } from "./StoryResult";

import { IdeaInput } from "./IdeaInput";
import { GuideVoice, JourneyMap } from "./JourneyGuide";
import { inspirations, libraryStation, routes, stations } from "./journey";

const sample: ZizouStory = {
  title: "الفانوس الذي أضاء الغابة",
  summary: "تتبع سلمى ضوءًا خافتًا، فتجد صديقًا يحتاج إلى مساعدتها.",
  scenes: [
    { title: "ضوء بين الأشجار", text: "كانت سلمى عائدة إلى قريتها حين لمحت ضوءًا خافتًا بين الأشجار. حملت فانوسها ومشت ببطء، حتى سمعت صوتًا صغيرًا يطلب المساعدة.", art: "" },
    { title: "صديق غير متوقّع", text: "وجدت تنّينًا صغيرًا يحاول إشعال الفوانيس المبلّلة. جلست إلى جواره وساعدته على تجفيفها. قال لها التنّين: ما أجمل أن نعمل معًا!", art: "" },
    { title: "طريق من الضوء", text: "أضاءت الفوانيس واحدًا بعد آخر. وحين عاد أهل الغابة إلى طريقهم، أدركت سلمى أن ضوءًا صغيرًا يصنع فرقًا كبيرًا حين نتشاركه.", art: "" },
  ],
};
const sampleMedia: SceneMedia[] = ["forest", "dragons", "cave"].map((name) => ({ image: `/assets/zizou-story/${name}.webp`, loading: false }));

const initial: StoryOptions = { mode: "original", hero: "", gender: "girl", supporting: [], audience: "young", style: "watercolor", voice: "narratress", idea: "", sourceId: "", consent: false };
const errors: Record<string, string> = {
  invalid: "راجع الحقول المطلوبة وحاول مرة أخرى.",
  consent: "اطلب من ولي الأمر قراءة الموافقة وتأكيدها.",
  photo: "اختر صورة JPEG أو PNG أو WebP صالحة.",
  source: "هذه القصة غير متاحة الآن. اختر قصة أخرى.",
  review: "تعذّر استخدام هذا المحتوى في قصة للأطفال. جرّب فكرة أو صورة أخرى.",
  rate: "بلغت حد المحاولات مؤقتًا. حاول لاحقًا.",
  "too-large": "الملف أكبر من الحجم المدعوم.",
  "not-configured": "توليد القصص غير متاح حاليًا. يمكنك مشاهدة الحكاية التجريبية.",
  expired: "انتهت مدة تجهيز هذه القصة. ابدأ قصة جديدة لإعادة المحاولة.",
  unavailable: "تعذّر إكمال الطلب. حاول مجددًا.",
};

type Run = { tokens: string[]; photo?: string; firstImage?: string; reference?: string; controller: AbortController };

async function json<T>(url: string, body: object, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? "unavailable");
  return data;
}

async function compressPhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12_000_000) throw new Error("photo");
  const original = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = original;
    await image.decode();
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("photo");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", .85);
  } finally {
    URL.revokeObjectURL(original);
  }
}

export function ZizouWorkshop({ enabled }: { enabled: boolean }) {
  const [options, setOptions] = useState(initial);
  const [journey, setJourney] = useState(false);
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState<string>();
  const [readingPhoto, setReadingPhoto] = useState(false);
  const photoVersion = useRef(0);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [status, setStatus] = useState<"idle" | "writing" | "ready">("idle");
  const [problem, setProblem] = useState("");
  const [story, setStory] = useState<ZizouStory>();
  const [media, setMedia] = useState<SceneMedia[]>([]);
  const [demo, setDemo] = useState(false);
  const [resultVersion, setResultVersion] = useState(0);
  const active = useRef<Run>(null);
  const pending = useRef(new Set<number>());
  const workshop = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lobby = useRef<HTMLHeadingElement>(null);
  const guide = useRef<HTMLAudioElement>(null);
  const currentRoute = routes.find(({ mode }) => mode === options.mode)!;
  const selectedSource = catalog.find(({ id }) => id === options.sourceId);
  const chosenStyle = styles.find(({ id }) => id === options.style)!;
  const isAdaptation = options.mode === "adaptation";
  const station = step === 0 && isAdaptation ? libraryStation : stations[step];
  const stationTitle = step === 0 && options.mode === "film" ? "ما فكرة فيلمك؟" : station.title;

  useEffect(() => () => active.current?.controller.abort(), []);

  const loadCatalog = useCallback(async () => {
    setCatalogStatus("loading");
    try {
      const response = await fetch("/api/zizou/catalog");
      if (!response.ok) throw new Error("catalog");
      const { items } = await response.json() as { items: CatalogItem[] };
      setCatalog(items);
      setCatalogStatus("ready");
    } catch {
      setCatalogStatus("error");
    }
  }, []);

  const reset = useCallback((mode: ZizouMode) => {
    active.current?.controller.abort();
    active.current = null;
    pending.current.clear();
    setStatus("idle");
    setStory(undefined);
    setMedia([]);
    setDemo(false);
    setProblem("");
    setStep(0);
    setPhoto(undefined);
    photoVersion.current++;
    setReadingPhoto(false);
    setOptions({ ...initial, mode });
  }, []);

  const moveFocus = useCallback(() => {
    requestAnimationFrame(() => {
      workshop.current?.scrollIntoView({ block: "start", behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const applyHash = () => {
      const route = routes.find(({ anchor }) => `#${anchor}` === window.location.hash);
      setJourney(Boolean(route));
      if (!route) {
        reset("original");
        return;
      }
      reset(route.mode);
      if (route.mode === "adaptation") void loadCatalog();
      moveFocus();
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [loadCatalog, moveFocus, reset]);

  function chooseMode(mode: ZizouMode, anchor: string) {
    reset(mode);
    setJourney(true);
    if (window.location.hash !== `#${anchor}`) {
      window.history.pushState(null, "", `#${anchor}`);
    }
    if (mode === "adaptation" && catalogStatus !== "ready") void loadCatalog();
    moveFocus();
  }

  function leaveJourney() {
    reset("original");
    setJourney(false);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    requestAnimationFrame(() => {
      lobby.current?.scrollIntoView({ block: "start", behavior: "instant" });
      lobby.current?.focus({ preventScroll: true });
    });
  }

  function goToStation(next: number) {
    setProblem("");
    setStep(next);
    moveFocus();
  }

  function appendIdea(phrase: string) {
    setOptions((current) => ({ ...current, idea: [current.idea, phrase].filter(Boolean).join(" ").slice(0, 300) }));
    setProblem("");
  }

  function update<Key extends keyof StoryOptions>(key: Key, value: StoryOptions[Key]) {
    setOptions((current) => ({ ...current, [key]: value }));
    setProblem("");
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const version = ++photoVersion.current;
    setReadingPhoto(true);
    try {
      const compressed = await compressPhoto(file);
      if (photoVersion.current === version) {
        setPhoto(compressed);
        setProblem("");
      }
    } catch {
      if (photoVersion.current === version) setProblem("اختر صورة واضحة بصيغة JPEG أو PNG أو WebP، بحجم لا يتجاوز 12 ميغابايت.");
    } finally {
      if (photoVersion.current === version) setReadingPhoto(false);
    }
  }

  async function generateScene(run: Run, index: number, image: boolean, audio: boolean) {
    if (run.controller.signal.aborted || pending.current.has(index)) return;
    pending.current.add(index);
    setMedia((current) => current.map((item, i) => i === index ? { ...item, loading: true } : item));
    try {
      const reference = index > 0 ? run.reference : undefined;
      const data = await json<{ image?: string; audio?: string; reference?: string; imageError?: string; audioError?: string }>("/api/zizou/media", {
        token: run.tokens[index], image, audio, ...(image ? { photo: run.photo ?? (reference ? run.firstImage : undefined), reference } : {}),
      }, run.controller.signal);
      if (active.current !== run) return;
      if (index === 0 && data.image && data.reference) {
        run.firstImage = data.image;
        run.reference = data.reference;
      }
      setMedia((current) => current.map((item, i) => i === index ? { image: data.image ?? item.image, audio: data.audio ?? item.audio, loading: false } : item));
      const mediaError = data.imageError ?? data.audioError;
      if (mediaError) setProblem(errors[mediaError] ?? errors.unavailable);
    } catch (error) {
      if (active.current !== run || run.controller.signal.aborted) return;
      setMedia((current) => current.map((item, i) => i === index ? { ...item, loading: false } : item));
      setProblem(errors[(error as Error).message] ?? errors.unavailable);
    } finally {
      if (active.current === run) pending.current.delete(index);
    }
  }

  async function generate() {
    if (!enabled || status === "writing") return;
    setProblem("");
    setDemo(false);
    guide.current?.pause();
    setStatus("writing");
    const run: Run = { tokens: [], photo, controller: new AbortController() };
    active.current = run;
    pending.current.clear();
    try {
      const data = await json<{ story: ZizouStory; tokens: string[] }>("/api/zizou/story", {
        options: { ...options, supporting: options.supporting.filter(({ name }) => name.trim()) }, photo,
      }, run.controller.signal);
      if (active.current !== run) return;
      run.tokens = data.tokens;
      setStory(data.story);
      setResultVersion((version) => version + 1);
      setMedia(data.tokens.map(() => ({ loading: true })));
      setStatus("ready");
      setPhoto(undefined);
      moveFocus();
      await generateScene(run, 0, true, true);
      for (let i = 1; i < run.tokens.length && !run.controller.signal.aborted; i += 2) {
        await Promise.all([generateScene(run, i, true, true), ...(i + 1 < run.tokens.length ? [generateScene(run, i + 1, true, true)] : [])]);
      }
    } catch (error) {
      if (active.current !== run || run.controller.signal.aborted) return;
      setProblem(errors[(error as Error).message] ?? errors.unavailable);
      setStatus("idle");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setProblem("");
    if (step === 0 && (isAdaptation ? !selectedSource : options.idea.trim().length < 3)) {
      setProblem(isAdaptation ? "اختر قصة من المكتبة." : "اكتب فكرة قصيرة أو اختر فكرة من الاقتراحات.");
    } else if (step === 1 && !options.hero.trim()) {
      setProblem("اكتب الاسم الأول لبطل القصة.");
    } else if (step === 1 && options.supporting.some(({ name, role }) => Boolean(name.trim()) !== Boolean(role.trim()))) {
      setProblem("اكتب اسم كل شخصية إضافية ودورها، أو احذف صفّها.");
    } else if (step === 3) {
      if (!options.consent) setProblem(errors.consent);
      else void generate();
    } else {
      goToStation(step + 1);
    }
  }

  function showDemo() {
    active.current?.controller.abort();
    active.current = null;
    pending.current.clear();
    setProblem("");
    setDemo(true);
    setStory(sample);
    setMedia(sampleMedia);
    setResultVersion((version) => version + 1);
    setStatus("ready");
    moveFocus();
  }

  function stop() {
    active.current?.controller.abort();
    active.current = null;
    pending.current.clear();
    if (status === "writing") setStatus("idle");
    else setMedia((current) => current.map((item) => ({ ...item, loading: false })));
  }

  if (!journey) {
    return (
      <section className="zz-lobby zz-width" aria-labelledby="zizou-title" id="paths">
        <header className="zz-lobby-heading">
          <h1 id="zizou-title" ref={lobby} tabIndex={-1}>عالم <span>زيزو</span></h1>
          <p>اختر كيف تبدأ حكايتك</p>
        </header>
        <div className="zz-cards">
          {routes.map((route) => (
            <button id={route.anchor} type="button" key={route.mode} className="zz-path" data-mode={route.mode} onClick={() => chooseMode(route.mode, route.anchor)}>
              <span className="zz-path-art">
                <Image src={`/assets/zizou-journey/${route.robot}.webp`} alt="" width={440} height={route.height} sizes="(max-width: 650px) 128px, 275px" />
              </span>
              <span className="zz-path-label">
                <span>{route.label}</span>
                <span className="zz-path-arrow"><Glyph name="forward" size={20} /></span>
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="zz-journey zz-width">
      <div className="zz-journey-nav">
        <button className="zz-text-button" type="button" onClick={leaveJourney}><Glyph name="back" size={19} /> عالم زيزو</button>
        <span>{currentRoute.label}</span>
      </div>
      <section id="workshop" ref={workshop} className="zz-workshop" aria-labelledby="zizou-workshop">
        <header className="zz-workshop-title">
          <h1 id="zizou-workshop" ref={heading} tabIndex={-1}>{status === "ready" ? "الحكاية بين يديك" : stationTitle}</h1>
          {status === "ready" && <button className="zz-btn zz-btn-light" type="button" onClick={() => chooseMode(options.mode, currentRoute.anchor)}><Glyph name="plus" /> ابدأ من جديد</button>}
        </header>
        {status === "ready" && story ? (
          <>
            <StoryResult key={resultVersion} story={story} media={media} mode={options.mode} demo={demo} onRetry={(index) => {
              if (!active.current) return;
              setProblem("");
              void generateScene(active.current, index, !media[index].image, !media[index].audio);
            }} />
            {problem && <p className="zz-problem" role="alert">{problem}</p>}
          </>
        ) : (
          <div className="zz-studio">
            <JourneyMap step={step} adaptation={isAdaptation} onReturn={goToStation} disabled={status === "writing"} />
            <GuideVoice key={station.audio} clip={station.audio} message={station.guide} audio={guide} />
            <form className="zz-form" onSubmit={submit}>
              {step === 0 && (isAdaptation ? (
                <>
                  {catalogStatus === "loading" && <p className="zz-status" role="status"><span className="zz-spinner" /> نفتح المكتبة…</p>}
                  {catalogStatus === "error" && <button type="button" className="zz-btn zz-btn-light" onClick={loadCatalog}>أعد فتح المكتبة</button>}
                  <div className="zz-catalog">
                    {catalog.map((item) => (
                      <button key={item.id} type="button" aria-pressed={item.id === options.sourceId} onClick={() => update("sourceId", item.id)}>
                        <Image src={item.cover ?? "/assets/zizou-story/cave.webp"} alt="" width={82} height={88} />
                        <span><strong>{item.title}</strong><small>{item.author}{item.sample ? " · قصة تجريبية" : ""}</small></span>
                      </button>
                    ))}
                  </div>
                  <IdeaInput label="كيف تتخيّل نفسك بطل القصة؟ (اختياري)" idea={options.idea} onChange={(idea) => update("idea", idea)} onAppend={appendIdea} guide={guide} />
                </>
              ) : (
                <>
                  <div className="zz-ideas" aria-label="أفكار مقترحة" role="group">
                    {inspirations.map(({ label, idea, icon }) => (
                      <button key={label} type="button" aria-pressed={options.idea === idea} onClick={() => update("idea", idea)}>
                        <CartoonIcon name={icon} size={38} />
                        {label}
                      </button>
                    ))}
                  </div>
                  <IdeaInput label="فكرتك" idea={options.idea} onChange={(idea) => update("idea", idea)} onAppend={appendIdea} guide={guide} />
                </>
              ))}
              {step === 1 && (
                <>
                  <div className="zz-fields">
                    <label className="zz-field"><span>الاسم الأول</span><input autoComplete="off" maxLength={32} placeholder="مثلًا: سلمى" value={options.hero} onChange={(event) => update("hero", event.target.value)} /></label>
                    <fieldset className="zz-picks"><legend>شخصية البطل</legend><div>{[["girl", "بطلة"], ["boy", "بطل"]].map(([id, label]) => <button key={id} type="button" aria-pressed={options.gender === id} onClick={() => update("gender", id as StoryOptions["gender"])}>{label}</button>)}</div></fieldset>
                  </div>
                  <div className="zz-photo">
                    {photo ? <Image unoptimized src={photo} width={62} height={62} alt="صورة البطل المختارة" /> : <span className="zz-photo-icon"><Glyph name="plus" /></span>}
                    <div><strong>صورة البطل <small>اختياري</small></strong><p>أضفها بموافقة ولي الأمر.</p></div>
                    <label className="zz-btn zz-btn-light zz-file">{readingPhoto ? "نجهّز الصورة…" : photo ? "استبدال" : "اختر صورة"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} aria-label="اختر صورة البطل" /></label>
                    {photo && <button className="zz-icon-button" aria-label="حذف الصورة" type="button" onClick={() => { photoVersion.current++; setPhoto(undefined); setReadingPhoto(false); }}><Glyph name="trash" /></button>}
                  </div>
                  <fieldset className="zz-support">
                    <legend>من يرافقه في المغامرة؟ <small>اختياري</small></legend>
                    {options.supporting.map((item, i) => (
                      <div key={i} className="zz-support-row">
                        <input aria-label={`اسم الشخصية ${i + 1}`} autoComplete="off" placeholder="الاسم الأول" value={item.name} maxLength={32} onChange={(event) => update("supporting", options.supporting.map((person, n) => n === i ? { ...person, name: event.target.value } : person))} />
                        <input aria-label={`دور الشخصية ${i + 1}`} placeholder="مثلًا: أخ، صديقة" value={item.role} maxLength={32} onChange={(event) => update("supporting", options.supporting.map((person, n) => n === i ? { ...person, role: event.target.value } : person))} />
                        <button className="zz-icon-button" aria-label={`حذف الشخصية ${i + 1}`} type="button" onClick={() => update("supporting", options.supporting.filter((_, n) => n !== i))}><Glyph name="trash" /></button>
                      </div>
                    ))}
                    {options.supporting.length < 3 && <button className="zz-text-button" type="button" onClick={() => update("supporting", [...options.supporting, { name: "", role: "" }])}><Glyph name="plus" /> أضف شخصية</button>}
                  </fieldset>
                </>
              )}
              {step === 2 && (
                <>
                  <fieldset className="zz-picks"><legend>كيف تتخيّل الرسوم؟</legend><div className="zz-style-grid">{styles.map((style) => <button type="button" key={style.id} aria-pressed={options.style === style.id} onClick={() => update("style", style.id)}><span className={`zz-swatch zz-swatch-${style.id}`} aria-hidden="true" />{style.label}</button>)}</div></fieldset>
                  <div className="zz-fields">
                    <fieldset className="zz-picks"><legend>صوت الراوي</legend><div>{voices.map((voice) => <button type="button" key={voice.id} aria-pressed={options.voice === voice.id} onClick={() => update("voice", voice.id)}><Glyph name="volume" size={17} />{voice.label}</button>)}</div></fieldset>
                    <fieldset className="zz-picks"><legend>عمر القارئ</legend><div>{audiences.map((audience) => <button type="button" key={audience.id} aria-pressed={options.audience === audience.id} onClick={() => update("audience", audience.id)}>{audience.label}</button>)}</div></fieldset>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <dl className="zz-summary">
                    <div><dt>{isAdaptation ? "القصة" : "الفكرة"}</dt><dd>{selectedSource?.title && isAdaptation ? selectedSource.title : options.idea}</dd></div>
                    {isAdaptation && options.idea.trim() && <div><dt>أمنيتك</dt><dd>{options.idea}</dd></div>}
                    <div><dt>الشخصيات</dt><dd>{[options.hero, ...options.supporting.map((person) => person.name)].filter(Boolean).join("، ")}</dd></div>
                    <div><dt>الرسم والصوت</dt><dd>{chosenStyle.label} · {voices.find(({ id }) => id === options.voice)?.label}</dd></div>
                  </dl>
                  {enabled ? (
                    <label className="zz-consent"><input type="checkbox" checked={options.consent} onChange={(event) => update("consent", event.target.checked)} /><span>أنا ولي الأمر وأوافق على إرسال تفاصيل الحكاية والصورة المختارة إلى OpenAI لإنشائها. <Link href="/privacy">الخصوصية</Link></span></label>
                  ) : (
                    <div className="zz-note"><p>توليد القصص غير متاح حاليًا. جرّب عارض الحكايات مع قصة قصيرة جاهزة.</p><button type="button" className="zz-btn zz-btn-light" onClick={showDemo}><Glyph name="play" /> شاهد الحكاية</button></div>
                  )}
                </>
              )}
              {problem && <p className="zz-problem" role="alert">{problem}</p>}
              {status === "writing" ? (
                <div className="zz-form-footer"><p className="zz-status" role="status"><span className="zz-spinner" /> يكتب زيزو حكايَتك…</p><button className="zz-btn zz-btn-light" type="button" onClick={stop}>إلغاء</button></div>
              ) : (
                <div className="zz-form-footer">
                  {step > 0 && <button className="zz-btn zz-btn-light" type="button" onClick={() => goToStation(step - 1)}><Glyph name="back" /> رجوع</button>}
                  <button className="zz-btn zz-btn-primary" type="submit" disabled={readingPhoto || (step === 3 && !enabled)}>
                    {step === 3 ? options.mode === "film" ? "أنشئ مشاهد الفيلم" : "أنشئ حكايتي" : "متابعة"} <Glyph name={step === 3 ? "sparkle" : "forward"} />
                  </button>
                </div>
              )}
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
