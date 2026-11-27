import { InfoTip } from "@/components/surahs/InfoTip";
import { surahSource } from "@/data/surahs";
import { reciter } from "@/lib/recitation";

/** Source of the Qur'anic text and recitation, behind an info icon. */
export function QuranInfo() {
  return (
    <InfoTip label="مصدر النص والتلاوة">
      <p className="font-display font-bold">مصدر النص</p>
      <p>
        {surahSource.text} (<bdi dir="ltr">{surahSource.url}</bdi>)، كما هو دون تعديل، ويُراجَع من جهة شرعية مختصة.
      </p>
      <p className="mt-2 font-display font-bold">التلاوة</p>
      <p>
        {reciter.name}، رواية حفص عن عاصم (<bdi dir="ltr">{reciter.source}</bdi>).
      </p>
    </InfoTip>
  );
}
