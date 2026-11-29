import type { CartoonIconName } from "@/components/ui/CartoonIcon";
import type { ZizouMode } from "@/lib/zizou/types";

export const routes = [
  { mode: "original", anchor: "create", label: "قصة من خيالك", robot: "idea", height: 434 },
  { mode: "adaptation", anchor: "personal", label: "أنت بطل الحكاية", robot: "hero", height: 440 },
  { mode: "film", anchor: "film", label: "فيلمك القصصي", robot: "film", height: 440 },
] as const satisfies readonly { mode: ZizouMode; anchor: string; label: string; robot: string; height: number }[];

export const stations = [
  { label: "الفكرة", title: "ما فكرة حكايتك؟", icon: "imagination", audio: "idea", guide: "اختر فكرةً تعجبك، أو اكتب فكرتك. يمكنك أيضًا أن تحكيها لي بالمايكروفون." },
  { label: "الشخصيات", title: "مَن بطل الحكاية؟", icon: "teammates", audio: "characters", guide: "اكتب اسم البطل. وإن أحببت، أضف صورته بموافقة ولي أمرك. من سيرافقك؟ أحد أفراد الأسرة، أم أصدقاء المدرسة؟" },
  { label: "الشكل والصوت", title: "كيف تبدو حكايتك؟", icon: "art", audio: "style", guide: "اختر كيف نرسم الحكاية، ومن تحب أن يرويها. ثم اختر عمر القارئ." },
  { label: "المراجعة", title: "حكايتك جاهزة للانطلاق!", icon: "storyFilm", audio: "review", guide: "لنراجع اختياراتك. إذا كان كل شيء كما تحب، اطلب من ولي أمرك الموافقة، ولنبدأ الحكاية." },
] as const satisfies readonly { label: string; title: string; icon: CartoonIconName; audio: string; guide: string }[];

export const libraryStation = { ...stations[0], label: "القصة", title: "اختر قصة من المكتبة", audio: "library", guide: "اختر قصة من المكتبة. يمكنك أيضًا أن تحكي لي كيف تتخيّل نفسك بطلَها." };

export const inspirations = [
  { label: "مغامرة", icon: "toybox", idea: "يعثر طفل على خريطة في صندوق قديم، فيبحث عن كنز يعرف قيمته أهل القرية." },
  { label: "خيال", icon: "imagination", idea: "في حديقةٍ تنبت فيها النجوم، يجد طفل بذرةً لا تضيء إلا عندما يتعاون الأصدقاء." },
  { label: "علوم", icon: "robot", idea: "يصنع طفل روبوتًا للمساعدة في المدرسة، ثم يتعاون مع أصدقائه لحل مشكلة لم يتوقّعوها." },
  { label: "طبيعة", icon: "sprout", idea: "يجد طفل طائرًا صغيرًا ضلّ طريقه، فيتعلّم كيف يعيده إلى مكانٍ آمن." },
  { label: "صداقة", icon: "teammates", idea: "ينتقل طفل إلى مدرسة جديدة، وتبدأ صداقته الأولى حين يشارك فكرةً في مشروع الصف." },
  { label: "فضاء", icon: "planet", idea: "يهبط طفل على كوكبٍ فقد ألوانه، ويساعد سكانه على إعادتها بطرقٍ مبتكرة." },
] as const satisfies readonly { label: string; icon: CartoonIconName; idea: string }[];
