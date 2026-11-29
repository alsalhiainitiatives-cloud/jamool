"use client";

/** Thaloob's wardrobe (cosmetics bought with coins), treasure chests, achievements and settings. */
import { useState } from "react";
import { cn } from "@/lib/cn";
import { achievements } from "@/lib/thaaloob-run/achievements";
import { difficulties, type DifficultyId } from "@/lib/thaaloob-run/difficulty";
import { chests, itemById, items, slots, type Slot } from "@/lib/thaaloob-run/economy";
import { buy, equip, openChest, type Save, type Settings } from "@/lib/thaaloob-run/save";
import { worldById } from "@/lib/thaaloob-run/worlds";
import { audio } from "./audio";
import { BadgeIcon, ChestIcon, CoinIcon, KeyIcon, LockIcon, StarIcon } from "./icons";
import { Btn, Panel, Toggle, ar } from "./ui";

export function Shop({ save, onSave, onBack, onPreview, onCheer }: { save: Save; onSave: (s: Save) => void; onBack: () => void; onPreview: (slot: Slot, id: string | null) => void; onCheer: () => void }) {
  const [tab, setTab] = useState<Slot | "chests">("glasses");
  const [note, setNote] = useState("");
  const list = tab === "chests" ? [] : items.filter((i) => i.slot === tab);
  return (
    <div className="ta-screen ta-side-screen">
      <Panel title="خزانة ثعلوب" onBack={onBack} className="ta-shop">
        <p className="ta-shop-wallet">
          <CoinIcon size={26} /> <b>{ar(save.wallet)}</b> عملة · <KeyIcon size={24} /> <b>{ar(save.keys)}</b> مفتاح
        </p>
        <div className="ta-tabs" role="tablist" aria-label="الأقسام">
          {[...slots, { id: "chests" as const, name: "صناديق الكنز" }].map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={tab === s.id} className={cn("ta-tab", tab === s.id && "is-on")} onClick={() => { audio.sfx("tap"); setTab(s.id); setNote(""); onPreview("glasses", null); }}>
              {s.name}
            </button>
          ))}
        </div>
        {tab !== "chests" ? (
          <ul className="ta-items">
            {list.map((it) => {
              const owned = save.owned.includes(it.id);
              const on = save.equip[it.slot] === it.id;
              const short = it.price !== null && !owned ? it.price - save.wallet : 0;
              return (
                <li key={it.id}>
                  <button
                    type="button"
                    className={cn("ta-item", on && "is-on", !owned && "is-locked")}
                    onMouseEnter={() => onPreview(it.slot, it.id)}
                    onFocus={() => onPreview(it.slot, it.id)}
                    onMouseLeave={() => onPreview(it.slot, null)}
                    onClick={() => {
                      if (owned) {
                        const next = equip(save, it.id);
                        if (next) {
                          audio.sfx("open");
                          onSave(next);
                        }
                        return;
                      }
                      if (it.price === null) {
                        setNote(`«${it.name}» موجود في أحد صناديق الكنز.`);
                        return;
                      }
                      const next = buy(save, it.id);
                      if (next) {
                        audio.sfx("buy");
                        onSave(next);
                        onCheer();
                        setNote(`صار «${it.name}» لك!`);
                      } else setNote(`تحتاج ${ar(short)} عملة أخرى. اجمعها في المغامرة!`);
                    }}
                  >
                    <span className="ta-swatch" style={{ background: it.color2 ? `linear-gradient(135deg, ${it.color} 50%, ${it.color2} 50%)` : it.color }} aria-hidden />
                    <b>{it.name}</b>
                    <small>
                      {on ? "تلبسه الآن" : owned ? "اضغط لتلبسه" : it.price === null ? (
                        <>
                          <ChestIcon size={18} /> في صندوق
                        </>
                      ) : (
                        <>
                          <CoinIcon size={18} /> {ar(it.price)}
                        </>
                      )}
                    </small>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="ta-chests">
            {chests.map((c) => {
              const opened = !!save.chests[c.world];
              const can = !opened && save.keys >= c.keys;
              return (
                <li key={c.world} className={cn("ta-chest", opened && "is-open")}>
                  <ChestIcon size={54} />
                  <div>
                    <b>{c.name}</b>
                    <small>
                      في داخله: {ar(c.coins)} عملة و{c.items.map((id) => `«${itemById(id)!.name}»`).join(" و")}
                    </small>
                    <small>
                      يُفتح بـ {ar(c.keys)} مفتاح · من مراحل {worldById(c.world).name}
                    </small>
                  </div>
                  {opened ? (
                    <span className="ta-chest-done">فُتح</span>
                  ) : (
                    <Btn
                      size="sm"
                      disabled={!can}
                      onClick={() => {
                        const next = openChest(save, c.world);
                        if (next) {
                          audio.sfx("chest");
                          onSave(next);
                          onCheer();
                          setNote(`فتحت ${c.name}!`);
                        }
                      }}
                    >
                      {can ? "افتح" : (
                        <>
                          <LockIcon size={18} /> {ar(c.keys)}
                        </>
                      )}
                    </Btn>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="ta-note" role="status">
          {note || (tab === "chests" ? "كل صندوق يعرض ما في داخله قبل فتحه." : "العملات تُكسب باللعب فقط.")}
        </p>
      </Panel>
    </div>
  );
}

export function Achievements({ save, onBack }: { save: Save; onBack: () => void }) {
  return (
    <div className="ta-screen ta-center">
      <Panel title="إنجازاتي" onBack={onBack} wide>
        <ul className="ta-ach">
          {achievements.map((a) => {
            const ok = save.achievements.includes(a.id);
            return (
              <li key={a.id} className={cn(!ok && "is-locked")}>
                <BadgeIcon icon={a.icon} size={44} />
                <b>{a.name}</b>
                <small>{ok ? "حصلت عليه!" : a.hint}</small>
              </li>
            );
          })}
        </ul>
        <dl className="ta-stats">
          <div>
            <dt>القفزات</dt>
            <dd>{ar(save.stats.jumps)}</dd>
          </div>
          <div>
            <dt>العملات التي جمعتها</dt>
            <dd>{ar(save.stats.coins)}</dd>
          </div>
          <div>
            <dt>المسافة كلها</dt>
            <dd>{ar(Math.round(save.stats.distance / 1000))} كم</dd>
          </div>
          <div>
            <dt>أفضل انطلاق حر</dt>
            <dd>{ar(save.endless.bestDistance)} م</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}

export function SettingsScreen({ save, onChange, onBack, onReset }: { save: Save; onChange: (s: Partial<Settings>) => void; onBack: () => void; onReset: () => void }) {
  const s = save.settings;
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="ta-screen ta-center">
      <Panel title="الإعدادات" onBack={onBack} wide className="ta-settings">
        <div className="ta-vol">
          <label>
            الموسيقى
            <input type="range" min={0} max={1} step={0.05} value={s.music} onChange={(e) => onChange({ music: Number(e.target.value) })} />
          </label>
          <label>
            المؤثرات الصوتية
            <input type="range" min={0} max={1} step={0.05} value={s.sfx} onChange={(e) => onChange({ sfx: Number(e.target.value) })} />
          </label>
        </div>
        <fieldset className="ta-seg">
          <legend>طريقة اللعب</legend>
          {difficulties.map((d) => (
            <label key={d.id} className={cn(s.difficulty === d.id && "is-on")}>
              <input type="radio" name="diff" checked={s.difficulty === d.id} onChange={() => onChange({ difficulty: d.id as DifficultyId })} />
              {d.name}
            </label>
          ))}
        </fieldset>
        <Toggle on={s.adaptive} onChange={(v) => onChange({ adaptive: v })} label="مساعدة ذكية" hint="تتمهّل اللعبة قليلًا إذا تكررت المحاولات في المرحلة نفسها." />
        <Toggle on={s.autoAssist} onChange={(v) => onChange({ autoAssist: v })} label="قفز وانزلاق تلقائي" hint="يقفز ثعلوب وينزلق وحده؛ عليك تغيير الطريق فقط." />
        <Toggle on={s.buttons} onChange={(v) => onChange({ buttons: v })} label="أزرار التحكم على الشاشة" hint="أزرار كبيرة إضافة إلى السحب." />
        <fieldset className="ta-seg">
          <legend>الحركة والمؤثرات</legend>
          {(
            [
              ["auto", "حسب الجهاز"],
              ["reduce", "أقل حركة"],
              ["full", "كاملة"],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={cn(s.motion === v && "is-on")}>
              <input type="radio" name="motion" checked={s.motion === v} onChange={() => onChange({ motion: v })} />
              {l}
            </label>
          ))}
        </fieldset>
        <fieldset className="ta-seg">
          <legend>جودة الرسوم</legend>
          {(
            [
              ["auto", "تلقائية"],
              ["high", "عالية"],
              ["low", "خفيفة"],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={cn(s.quality === v && "is-on")}>
              <input type="radio" name="quality" checked={s.quality === v} onChange={() => onChange({ quality: v })} />
              {l}
            </label>
          ))}
        </fieldset>
        <p className="ta-privacy">
          <StarIcon size={18} /> يُحفظ تقدّمك في هذا المتصفح فقط، ولا تجمع اللعبة أي بيانات شخصية، ولا إعلانات فيها ولا مشتريات.
        </p>
        {confirm ? (
          <div className="ta-confirm">
            <span>هل تريد حذف كل التقدم في هذه اللعبة؟</span>
            <Btn tone="coral" size="sm" onClick={onReset}>
              نعم، احذف
            </Btn>
            <Btn tone="cream" size="sm" onClick={() => setConfirm(false)}>
              لا
            </Btn>
          </div>
        ) : (
          <Btn tone="ghost" size="sm" onClick={() => setConfirm(true)}>
            بدء التقدم من جديد
          </Btn>
        )}
      </Panel>
    </div>
  );
}
