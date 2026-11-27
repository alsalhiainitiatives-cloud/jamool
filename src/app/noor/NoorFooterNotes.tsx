import { Note } from "@/components/ui/States";
import { surahSource } from "@/data/surahs";
import { reciter } from "@/lib/recitation";

export function QuranNotes() {
  return (
    <div className="mt-8 grid max-w-3xl gap-3">
      <Note>
        مصدر النص: {surahSource.text} (<bdi dir="ltr">{surahSource.url}</bdi>)، كما هو دون تعديل. يُراجَع العرض من جهة شرعية مختصة قبل الإطلاق.
      </Note>
      <Note>
        التلاوة بصوت {reciter.name}، رواية حفص عن عاصم (<bdi dir="ltr">{reciter.source}</bdi>).
      </Note>
    </div>
  );
}
