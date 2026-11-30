"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ZizouIcon } from "@/components/zizou/ZizouIcon";
import { animalSpecies, MAX_COMPANIONS, styles, voices, type CatalogItem, type SceneMedia, type StoryOptions, type ZizouMode, type ZizouStory } from "@/lib/zizou/types";
import { StoryResult } from "./StoryResult";

import { IdeaCards, IdeaInput } from "./IdeaInput";
import { JourneyMap, useGuideAudio } from "./JourneyGuide";
import { CastCard } from "./CastCard";
import { ArtPicker, LookPicker, pageLayouts, type PageLayout } from "./LookPicker";
import { filmEditionStation, libraryStation, routes, stations } from "./journey";

const sample: ZizouStory = {
  title: "الفانوس الذي أضاء الغابة",
  summary: "تتبع سلمى ضوءًا خافتًا، فتجد صديقًا يحتاج إلى مساعدتها.",
  scenes: [
    { title: "ضوء بين الأشجار", text: "كانت سلمى عائدة إلى قريتها حين لمحت ضوءًا خافتًا بين الأشجار. حملت فانوسها ومشت ببطء، حتى سمعت صوتًا صغيرًا يطلب المساعدة.", art: "" },
    { title: "صديق غير متوقّع", text: "وجدت تنّينًا صغيرًا يحاول إشعال الفوانيس المبلّلة. جلست إلى جواره وساعدته على تجفيفها. قال لها التنّين: ما أجمل أن نعمل معًا!", art: "" },
    { title: "طريق من الضوء", text: "أضاءت الفوانيس واحدًا بعد آخر. وحين عاد أهل الغابة إلى طريقهم، أدركت سلمى أن ضوءًا صغيرًا يصنع فرقًا كبيرًا حين نتشاركه.", art: "" },
  ],
};
const reviewStep = stations.length - 1;

const sampleMedia: SceneMedia[] = ["forest", "dragons", "cave"].map((name) => ({ image: `/assets/zizou-story/${name}.webp`, loading: false }));

type Companion = StoryOptions["supporting"][number] & { id: string };
type Draft = Omit<StoryOptions, "supporting"> & { supporting: Companion[] };

const initial: Draft = { mode: "original", hero: "", gender: "girl", supporting: [], audience: "young", style: "watercolor", voice: "narratress", idea: "", sourceId: "", consent: false };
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

type Run = { tokens: string[]; photo?: string; companionPhotos?: (string | null)[]; firstImage?: string; reference?: string; controller: AbortController };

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
    const scale = Math.min(1, 600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("photo");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const portrait = canvas.toDataURL("image/jpeg", .82);
    if (portrait.length <= 210_000) return portrait;
    const compressed = canvas.toDataURL("image/jpeg", .48);
    if (compressed.length > 210_000) throw new Error("photo");
    return compressed;
  } finally {
    URL.revokeObjectURL(original);
  }
}

function stationFor(step: number, mode: ZizouMode) {
  if (step === 0 && mode === "adaptation") return libraryStation;
  if (step === 3 && mode === "film") return filmEditionStation;
  return stations[step];
}

export function ZizouWorkshop({ enabled }: { enabled: boolean }) {
  const [options, setOptions] = useState(initial);
  const [journey, setJourney] = useState(false);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [photos, setPhotos] = useState<Record<string, string | undefined>>({});
  const [photoLoads, setPhotoLoads] = useState<string[]>([]);
  const pendingPhotos = useRef(new Map<string, symbol>());
  const [layout, setLayout] = useState<PageLayout>("spread");
  const { audio: guide, silent, play: playGuide, pause: pauseGuide, toggle: toggleGuide } = useGuideAudio();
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
  const currentRoute = routes.find(({ mode }) => mode === options.mode)!;
  const selectedSource = catalog.find(({ id }) => id === options.sourceId);
  const chosenStyle = styles.find(({ id }) => id === options.style)!;
  const isAdaptation = options.mode === "adaptation";
  const station = stationFor(step, options.mode);
  const speciesLabel = animalSpecies.find(({ id }) => id === options.animal)?.label;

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
    setFurthest(0);
    pauseGuide();
    setPhotos({});
    pendingPhotos.current.clear();
    setPhotoLoads([]);
    setLayout("spread");
    setOptions({ ...initial, mode });
  }, [pauseGuide]);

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
      playGuide(stationFor(0, route.mode).audio);
      if (route.mode === "adaptation") void loadCatalog();
      moveFocus();
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [loadCatalog, moveFocus, playGuide, reset]);

  function chooseMode(mode: ZizouMode, anchor: string) {
    reset(mode);
    setJourney(true);
    playGuide(stationFor(0, mode).audio);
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
    setFurthest((current) => Math.max(current, next));
    if (next < step && options.consent) setOptions((current) => ({ ...current, consent: false }));
    playGuide(stationFor(next, options.mode).audio);
    moveFocus();
  }

  function appendIdea(phrase: string) {
    setOptions((current) => ({ ...current, idea: [current.idea, phrase].filter(Boolean).join(" ").slice(0, 300) }));
    setProblem("");
  }

  function update<Key extends keyof Draft>(key: Key, value: Draft[Key]) {
    setOptions((current) => ({ ...current, [key]: value }));
    setProblem("");
  }

  function clearPhoto(id: string) {
    pendingPhotos.current.delete(id);
    setPhotoLoads((current) => current.filter((entry) => entry !== id));
    setPhotos((current) => ({ ...current, [id]: undefined }));
  }

  async function uploadPhoto(id: string, file: File) {
    const request = Symbol();
    pendingPhotos.current.set(id, request);
    setPhotoLoads((current) => current.includes(id) ? current : [...current, id]);
    try {
      const compressed = await compressPhoto(file);
      if (pendingPhotos.current.get(id) !== request) return;
      setPhotos((current) => ({ ...current, [id]: compressed }));
      setProblem("");
    } catch {
      if (pendingPhotos.current.get(id) === request) setProblem("اختر صورة JPEG أو PNG أو WebP أصغر من 12 ميغابايت.");
    } finally {
      if (pendingPhotos.current.get(id) === request) {
        pendingPhotos.current.delete(id);
        setPhotoLoads((current) => current.filter((entry) => entry !== id));
      }
    }
  }

  function updateCompanion(id: string, fields: Partial<Omit<Companion, "id">>) {
    update("supporting", options.supporting.map((person) => person.id === id ? { ...person, ...fields } : person));
  }

  async function generateScene(run: Run, index: number, image: boolean, audio: boolean) {
    if (run.controller.signal.aborted || pending.current.has(index)) return;
    pending.current.add(index);
    setMedia((current) => current.map((item, i) => i === index ? { ...item, loading: true } : item));
    try {
      const reference = index > 0 ? run.reference : undefined;
      const data = await json<{ image?: string; audio?: string; reference?: string; imageError?: string; audioError?: string }>("/api/zizou/media", {
        token: run.tokens[index], image, audio, ...(image ? { photo: run.photo ?? (reference ? run.firstImage : undefined), companionPhotos: run.companionPhotos, reference } : {}),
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
    if (!enabled || status === "writing" || photoLoads.length) return;
    setProblem("");
    setDemo(false);
    pauseGuide();
    setStatus("writing");
    const named = options.supporting.filter(({ name }) => name.trim());
    const portraits = named.map(({ id }) => photos[id] ?? null);
    const run: Run = {
      tokens: [],
      photo: photos.hero,
      companionPhotos: portraits.some(Boolean) ? portraits : undefined,
      controller: new AbortController(),
    };
    active.current = run;
    pending.current.clear();
    try {
      const data = await json<{ story: ZizouStory; tokens: string[] }>("/api/zizou/story", {
        options: { ...options, supporting: named.map(({ name, role, gender, animal }) => ({ name, role, gender, animal })) }, photo: run.photo, companionPhotos: run.companionPhotos,
      }, run.controller.signal);
      if (active.current !== run) return;
      run.tokens = data.tokens;
      setStory(data.story);
      setResultVersion((version) => version + 1);
      setMedia(data.tokens.map(() => ({ loading: true })));
      setStatus("ready");
      setPhotos({});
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

  function validateStation(index: number) {
    if (index === 0 && (isAdaptation ? !selectedSource : options.idea.trim().length < 3)) {
      return isAdaptation ? "اختر قصة من المكتبة أولًا." : "اختر فكرة أو اكتب قصتك أولًا.";
    }
    if (index === 1) {
      if (photoLoads.length) return "انتظر قليلًا حتى تجهز الصور.";
      if (!options.hero.trim()) return "اكتب الاسم الأول للبطل.";
      if (options.gender === "animal" && !options.animal) return "اختر نوع حيوان البطل.";
      for (const { name, role, gender, animal } of options.supporting) {
        if (!name.trim() || !role.trim() || (gender === "animal" && !animal)) {
          return "أكمل بطاقة كل رفيق بالاسم والعلاقة ونوع الحيوان إن احتاج، أو احذف البطاقة.";
        }
      }
    }
    return "";
  }

  function selectStation(next: number) {
    if (next === step || next > Math.max(furthest, step + 1) || status === "writing") return;
    if (next > step) {
      for (let index = 0; index < next; index++) {
        const issue = validateStation(index);
        if (issue) {
          if (index !== step) goToStation(index);
          else moveFocus();
          setProblem(issue);
          return;
        }
      }
    }
    goToStation(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (step !== reviewStep || status === "writing") return;
    if (!options.consent) setProblem(errors.consent);
    else void generate();
  }

  function showDemo() {
    active.current?.controller.abort();
    active.current = null;
    pending.current.clear();
    pauseGuide();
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
            <a id={route.anchor} href={`#${route.anchor}`} key={route.mode} className="zz-path" data-mode={route.mode} onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              chooseMode(route.mode, route.anchor);
            }}>
              <span className="zz-path-art">
                <Image src={`/assets/zizou-journey/${route.robot}.webp`} alt="" width={440} height={route.height} sizes="(max-width: 650px) 128px, 275px" />
              </span>
              <span className="zz-path-label">
                <span>{route.label}</span>
                <span className="zz-path-arrow"><ZizouIcon name="forward" size={20} /></span>
              </span>
            </a>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="zz-journey zz-width">
      <section id="workshop" ref={workshop} className="zz-workshop" aria-labelledby="zizou-workshop">
        <div className={status === "ready" ? undefined : "zz-flight-deck"}>
          <div className="zz-journey-nav">
          <button className="zz-text-button" type="button" onClick={leaveJourney}><ZizouIcon name="back" size={19} /> عالم زيزو</button>
          <span>{currentRoute.label}</span>
          {status !== "ready" && (
            <button type="button" className="zz-sound" aria-label={silent ? "تفعيل الإرشاد الصوتي" : "كتم الإرشاد الصوتي"} onClick={() => toggleGuide(station.audio)}>
              <ZizouIcon name="volume" size={21} />
              {silent && <span aria-hidden="true" />}
            </button>
          )}
          </div>
          {status !== "ready" && <JourneyMap step={step} adaptation={isAdaptation} furthest={furthest} onSelect={selectStation} disabled={status === "writing"} />}
        </div>
        <header className={status === "ready" ? "zz-result-toolbar" : "zz-workshop-title"}>
          <h1 id="zizou-workshop" ref={heading} tabIndex={-1} className={status === "ready" ? "sr-only" : undefined}>{status === "ready" ? "الحكاية بين يديك" : station.title}</h1>
          {status === "ready" && <button className="zz-book-action" type="button" aria-label="ابدأ من جديد" title="ابدأ من جديد" onClick={() => chooseMode(options.mode, currentRoute.anchor)}><ZizouIcon name="plus" /></button>}
        </header>
        {status === "ready" && story ? (
          <>
            <StoryResult key={resultVersion} story={story} media={media} mode={options.mode} layout={layout} demo={demo} heroName={options.hero} onRetry={(index) => {
              if (!active.current) return;
              setProblem("");
              void generateScene(active.current, index, !media[index].image, !media[index].audio);
            }} />
            {problem && <p className="zz-problem" role="alert">{problem}</p>}
          </>
        ) : (
          <div className="zz-studio">
            <form className="zz-form" onSubmit={submit}>
              <p className="sr-only">{station.guide}</p>
              {problem && <p className="zz-problem" role="alert">{problem}</p>}
              <div key={step} className="zz-chapter">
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
                    <IdeaCards idea={options.idea} onSelect={(idea) => update("idea", idea)} />
                    <IdeaInput label="فكرتك" idea={options.idea} onChange={(idea) => update("idea", idea)} onAppend={appendIdea} guide={guide} />
                  </>
                ))}
                {step === 1 && (
                  <div className="zz-cast">
                    <CastCard
                      title="بطاقة البطل" nameLabel="الاسم الأول للبطل" name={options.hero}
                      kind={options.gender} animal={options.animal}
                      photo={photos.hero} busy={photoLoads.includes("hero")} primary
                      onName={(name) => update("hero", name)}
                      onKind={(gender) => {
                        setOptions((current) => ({ ...current, gender, animal: gender === "animal" ? current.animal : undefined }));
                        setProblem("");
                      }}
                      onAnimal={(animal) => update("animal", animal)}
                      onPhoto={(file) => void uploadPhoto("hero", file)}
                      onClear={() => clearPhoto("hero")}
                    />
                    {options.supporting.map(({ id, name, role, gender, animal }, index) => {
                      const title = `الرفيق ${(index + 1).toLocaleString("ar-SA")}`;
                      return (
                        <CastCard
                          key={id} title={title} nameLabel={`اسم الشخصية ${index + 1}`}
                          name={name} kind={gender ?? "girl"} animal={animal} role={role}
                          photo={photos[id]} busy={photoLoads.includes(id)}
                          onName={(value) => updateCompanion(id, { name: value })}
                          onKind={(kind) => updateCompanion(id, { gender: kind, animal: kind === "animal" ? animal : undefined })}
                          onAnimal={(value) => updateCompanion(id, { animal: value })}
                          onRole={(value) => updateCompanion(id, { role: value })}
                          onPhoto={(file) => void uploadPhoto(id, file)}
                          onClear={() => clearPhoto(id)}
                          onRemove={() => {
                            clearPhoto(id);
                            update("supporting", options.supporting.filter((person) => person.id !== id));
                          }}
                        />
                      );
                    })}
                    {options.supporting.length < MAX_COMPANIONS && (
                      <button className="zz-add-companion" type="button" onClick={() => update("supporting", [...options.supporting, { id: crypto.randomUUID(), name: "", role: "", gender: "girl" }])}>
                        <span><ZizouIcon name="plus" size={26} /></span> أضف شخصية
                      </button>
                    )}
                  </div>
                )}
                {step === 2 && <ArtPicker style={options.style} onChange={(style) => update("style", style)} />}
                {step === 3 && <LookPicker options={options} change={(patch) => {
                    setOptions((current) => ({ ...current, ...patch }));
                    setProblem("");
                  }} layout={layout} setLayout={setLayout} />}
                {step === reviewStep && (
                  <>
                    <dl className="zz-summary">
                      <div><dt>{isAdaptation ? "القصة" : "الفكرة"}</dt><dd>{selectedSource?.title && isAdaptation ? selectedSource.title : options.idea}</dd></div>
                      {isAdaptation && options.idea.trim() && <div><dt>أمنيتك</dt><dd>{options.idea}</dd></div>}
                      <div><dt>الشخصيات</dt><dd>{[speciesLabel && options.gender === "animal" ? `${options.hero} · ${speciesLabel}` : options.hero, ...options.supporting.map((person) => person.name)].join("، ")}</dd></div>
                      <div><dt>الرسم والصوت</dt><dd>{chosenStyle.label} · {voices.find(({ id }) => id === options.voice)?.label}</dd></div>
                      {options.mode !== "film" && <div><dt>الصفحات</dt><dd>{pageLayouts.find(({ id }) => id === layout)?.label}</dd></div>}
                    </dl>
                    {enabled ? (
                      <label className="zz-consent"><input type="checkbox" checked={options.consent} onChange={(event) => update("consent", event.target.checked)} /><span>أنا ولي الأمر وأوافق على إرسال تفاصيل الحكاية والصور المختارة إلى OpenAI لإنشائها. <Link href="/privacy">الخصوصية</Link></span></label>
                    ) : (
                      <div className="zz-note"><p>توليد القصص غير متاح حاليًا. جرّب عارض الحكايات مع قصة قصيرة جاهزة.</p><button type="button" className="zz-btn zz-btn-light" onClick={showDemo}><ZizouIcon name="play" /> شاهد الحكاية</button></div>
                    )}
                  </>
                )}
              </div>
              {status === "writing" ? (
                <div className="zz-form-footer"><p className="zz-status" role="status"><span className="zz-spinner" /> يكتب زيزو حكايَتك…</p><button className="zz-btn zz-btn-light" type="button" onClick={stop}>إلغاء</button></div>
              ) : step === reviewStep && enabled && (
                <div className="zz-form-footer">
                  <button className="zz-btn zz-btn-primary" type="submit" disabled={photoLoads.length > 0}>
                    {options.mode === "film" ? "أنشئ مشاهد الفيلم" : "أنشئ حكايتي"} <ZizouIcon name="sparkle" />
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
