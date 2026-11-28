import type { CharacterId } from "@/lib/brand-assets";
import type { GameRound } from "./story-extras";
import type { Story } from "./stories";

/**
 * Maha's world. Part one is the Values Garden: the six values adopted by
 * the Saudi Ministry of Education, each a plot in the garden with a story,
 * a "what would you do?" game, a picture to colour and a small daily task.
 * Every activity finished waters the value's flower until it blooms.
 */

export type ValueId = "discipline" | "honesty" | "determination" | "tolerance" | "cooperation" | "belonging";

export type GardenValue = {
  id: ValueId;
  name: string;
  /** One short line a child can repeat. */
  meaning: string;
  color: string;
  light: string;
  deep: string;
  hero: CharacterId;
  /** The colouring page that goes with this value. */
  page: string;
  daily: string;
  story: Story;
  game: { title: string; rounds: GameRound[] };
};

const story = (id: ValueId, s: Omit<Story, "slug" | "topic" | "summary"> & { summary?: string }): Story => ({
  slug: `value-${id}`,
  topic: "values",
  summary: s.summary ?? s.lesson,
  ...s,
});

export const gardenValues: GardenValue[] = [
  {
    id: "discipline",
    name: "الانضباط",
    meaning: "أن أفعل الشيء الصحيح في وقته",
    color: "#3E9BC8",
    light: "#D6EEF9",
    deep: "#1F6E96",
    hero: "zizou",
    page: "clock",
    daily: "رتّب حقيبتك للمدرسة قبل النوم",
    story: story("discipline", {
      title: "زيزو والمنبّه الكسول",
      age: "6-8",
      minutes: 3,
      hero: "zizou",
      cover: { sky: "#D6EEF9", ground: "#3E9BC8", orb: "#FFFFFF" },
      lesson: "حين نحترم الوقت، يتّسع يومنا لكل ما نحب.",
      pages: [
        "كان عند زيزو رحلة مع أصدقائه إلى الواحة في الصباح الباكر.",
        "قال زيزو: «سألعب قليلًا ثم أنام». لكن اللعب طال، ونسي أن يضبط المنبّه.",
        "في الصباح استيقظ زيزو متأخرًا، فوجد الحافلة قد ابتعدت. حزن كثيرًا.",
        "جلس زيزو مع جمّول وقال: «ماذا أفعل حتى لا يتكرر هذا؟». قال جمّول: «لكل شيء وقته يا صديقي».",
        "رسم زيزو جدولًا ملوّنًا: وقت للعب، ووقت للنوم، ووقت للاستعداد. وفي الرحلة التالية كان أول الواصلين!",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "حان وقت النوم وأنت تلعب. ماذا تفعل؟", choices: [{ label: "أكمل اللعب", pic: "/assets/maha3d/acts/controller.webp" }, { label: "أذهب للنوم", pic: "/assets/maha3d/acts/bed.webp" }, { label: "أختبئ", pic: "/assets/maha3d/acts/curtain.webp" }], answer: 1, cheer: "أحسنت! النوم في وقته يجعلك نشيطًا" },
        { prompt: "رنّ جرس الحصة. أين تذهب؟", choices: [{ label: "إلى الفصل", pic: "/assets/maha3d/acts/school.webp" }, { label: "إلى الملعب", pic: "/assets/maha3d/acts/football.webp" }, { label: "إلى البيت", pic: "/assets/maha3d/acts/house.webp" }], answer: 0, cheer: "رائع! الانضباط يبدأ بالحضور في الوقت" },
        { prompt: "ماذا تفعل بعد اللعب بألعابك؟", choices: [{ label: "أتركها على الأرض", pic: "/assets/maha3d/acts/teddyfloor.webp" }, { label: "أعيدها إلى مكانها", pic: "/assets/maha3d/acts/toybox.webp" }, { label: "أرميها", pic: "/assets/maha3d/acts/bin.webp" }], answer: 1, cheer: "ممتاز! كل شيء في مكانه" },
      ],
    },
  },
  {
    id: "honesty",
    name: "الأمانة",
    meaning: "أن أحفظ ما ليس لي وأقول الحق",
    color: "#3FB57F",
    light: "#D8F3E6",
    deep: "#1E7D50",
    hero: "thaloob",
    page: "chest",
    daily: "إن وجدت شيئًا ليس لك فأعده إلى صاحبه",
    story: story("honesty", {
      title: "ثعلوب والمحفظة الضائعة",
      age: "6-8",
      minutes: 3,
      hero: "thaloob",
      cover: { sky: "#D8F3E6", ground: "#3FB57F", orb: "#FFC43D" },
      lesson: "الأمين يحبه الناس ويثقون به.",
      pages: [
        "كان ثعلوب يمشي في السوق، فرأى محفظة حمراء على الأرض.",
        "فتحها فوجد فيها نقودًا كثيرة وصورة لطفلة صغيرة.",
        "فكّر ثعلوب: «أستطيع أن أشتري بها ألعابًا كثيرة!». ثم نظر إلى الصورة وتوقّف.",
        "قال ثعلوب: «هذه ليست لي، وصاحبها يبحث عنها الآن». وذهب إلى حارس السوق.",
        "عادت المحفظة إلى صاحبتها، فابتسمت وقالت: «شكرًا يا ثعلوب، أنت أمين». وشعر ثعلوب بفرح لا تشتريه النقود.",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "وجدت قلمًا جميلًا في الفصل. ماذا تفعل؟", choices: [{ label: "آخذه لي", pic: "/assets/maha3d/acts/pocket.webp" }, { label: "أعطيه للمعلّم", pic: "/assets/maha3d/acts/teacherdesk.webp" }, { label: "أرميه", pic: "/assets/maha3d/acts/bin.webp" }], answer: 1, cheer: "أحسنت! الأمين يعيد الأشياء لأصحابها" },
        { prompt: "أعطاك البائع باقيًا أكثر من حقك. ماذا تفعل؟", choices: [{ label: "أعيد الزيادة", pic: "/assets/maha3d/acts/coins.webp" }, { label: "أسكت", pic: "/assets/maha3d/acts/lockedbubble.webp" }, { label: "أشتري حلوى", pic: "/assets/maha3d/acts/candy.webp" }], answer: 0, cheer: "رائع! هذه هي الأمانة" },
        { prompt: "صديقك أعارك كتابًا. ماذا تفعل؟", choices: [{ label: "أحافظ عليه وأعيده", pic: "/assets/maha3d/acts/bluebook.webp" }, { label: "أرسم فيه", pic: "/assets/maha3d/acts/scribbles.webp" }, { label: "أنساه", pic: "/assets/maha3d/acts/question.webp" }], answer: 0, cheer: "ممتاز! حفظ الأمانة جميل" },
      ],
    },
  },
  {
    id: "determination",
    name: "العزيمة",
    meaning: "ألّا أستسلم حتى أصل",
    color: "#E0A93A",
    light: "#FBEFD2",
    deep: "#A8741A",
    hero: "jamool",
    page: "mountain",
    daily: "جرّب شيئًا صعبًا مرة أخرى ولا تستسلم",
    story: story("determination", {
      title: "جمّول وقمّة الكثيب",
      age: "3-5",
      minutes: 3,
      hero: "jamool",
      cover: { sky: "#FBEFD2", ground: "#E0A93A", orb: "#FFFFFF" },
      lesson: "كل خطوة صغيرة تقرّبنا من القمّة.",
      pages: [
        "أراد جمّول أن يصعد أعلى كثيب في الصحراء.",
        "صعد قليلًا فانزلق إلى الأسفل. ضحك وقال: «مرة أخرى!».",
        "صعد مرة ثانية، فهبّت الريح وأوقعته. تعب جمّول قليلًا.",
        "قالت نور: «امشِ خطوة خطوة، ولا تنظر إلى الأسفل». فأخذ جمّول نفسًا عميقًا.",
        "خطوة… ثم خطوة… حتى وصل إلى القمّة! ورأى الصحراء كلها تلمع تحت الشمس.",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "لم تنجح في تركيب اللعبة. ماذا تفعل؟", choices: [{ label: "أتركها", pic: "/assets/maha3d/acts/puzzlemess.webp" }, { label: "أحاول مرة أخرى", pic: "/assets/maha3d/acts/puzzledone.webp" }, { label: "أبكي", pic: "/assets/maha3d/acts/raincloud.webp" }], answer: 1, cheer: "أحسنت! المحاولة طريق النجاح" },
        { prompt: "الواجب صعب قليلًا. ماذا تفعل؟", choices: [{ label: "أفكّر وأسأل", pic: "/assets/maha3d/acts/bulb.webp" }, { label: "أنام", pic: "/assets/maha3d/acts/bed.webp" }, { label: "أمزّق الورقة", pic: "/assets/maha3d/acts/torn.webp" }], answer: 0, cheer: "رائع! صاحب العزيمة يفكر ويسأل" },
        { prompt: "تتعلّم ركوب الدراجة ووقعت. ماذا تفعل؟", choices: [{ label: "لن أركبها أبدًا", pic: "/assets/maha3d/acts/storm.webp" }, { label: "أقوم وأحاول", pic: "/assets/maha3d/acts/bike.webp" }, { label: "أرميها", pic: "/assets/maha3d/acts/bin.webp" }], answer: 1, cheer: "ممتاز! تقوم وتكمل" },
      ],
    },
  },
  {
    id: "tolerance",
    name: "التسامح",
    meaning: "أن أعفو وأبدأ من جديد",
    color: "#E2709E",
    light: "#FBE0EB",
    deep: "#A8406B",
    hero: "noor",
    page: "heart",
    daily: "سامح من أخطأ في حقك اليوم وابتسم له",
    story: story("tolerance", {
      title: "نور والرسمة الممسوحة",
      age: "6-8",
      minutes: 3,
      hero: "noor",
      cover: { sky: "#FBE0EB", ground: "#E2709E", orb: "#FFFFFF" },
      lesson: "القلب المسامح خفيف وسعيد.",
      pages: [
        "رسمت نور لوحة جميلة لشجرة كبيرة، ووضعتها على الطاولة.",
        "مرّ ثعلوب مسرعًا فاصطدم بالطاولة، فانسكب الماء على اللوحة.",
        "حزنت نور وغضبت. قال ثعلوب بصوت خافت: «آسف يا نور، لم أقصد».",
        "سكتت نور قليلًا، ثم قالت: «أسامحك يا ثعلوب. هيا نرسم معًا لوحة جديدة».",
        "رسما معًا شجرة أكبر وأجمل، وصارت صداقتهما أقوى من قبل.",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "صديقك أخذ لعبتك ثم اعتذر. ماذا تفعل؟", choices: [{ label: "أسامحه", pic: "/assets/maha3d/acts/handshake.webp" }, { label: "أغضب منه", pic: "/assets/maha3d/acts/storm.webp" }, { label: "لا أكلّمه", pic: "/assets/maha3d/acts/crossedarms.webp" }], answer: 0, cheer: "أحسنت! التسامح يقوّي الصداقة" },
        { prompt: "أخوك داس على رسمتك دون قصد. ماذا تقول؟", choices: [{ label: "لا بأس", pic: "/assets/maha3d/acts/heart.webp" }, { label: "سأفعل مثلك", pic: "/assets/maha3d/acts/storm.webp" }, { label: "أصرخ", pic: "/assets/maha3d/acts/megaphone.webp" }], answer: 0, cheer: "رائع! قلبك كبير" },
        { prompt: "زميل جديد مختلف عنك. ماذا تفعل؟", choices: [{ label: "أضحك عليه", pic: "/assets/maha3d/acts/laugh.webp" }, { label: "أدعوه للّعب", pic: "/assets/maha3d/acts/football.webp" }, { label: "أتجاهله", pic: "/assets/maha3d/acts/closedeye.webp" }], answer: 1, cheer: "ممتاز! نحترم من يختلف عنّا" },
      ],
    },
  },
  {
    id: "cooperation",
    name: "التعاون",
    meaning: "معًا ننجز أكثر",
    color: "#2F8C9C",
    light: "#D5EEF1",
    deep: "#1A5F6B",
    hero: "maha",
    page: "puzzle",
    daily: "ساعد أسرتك في تجهيز المائدة",
    story: story("cooperation", {
      title: "مها والجدارية الكبيرة",
      age: "6-8",
      minutes: 3,
      hero: "maha",
      cover: { sky: "#D5EEF1", ground: "#2F8C9C", orb: "#FFC43D" },
      lesson: "يد واحدة لا تصفّق، ومعًا نصنع الجمال.",
      pages: [
        "أرادت مها أن ترسم جدارية كبيرة على سور المدرسة.",
        "بدأت وحدها، لكن السور كان طويلًا جدًا، وتعبت يداها.",
        "جاء جمّول يحمل الألوان، وزيزو يحمل السلّم، ونور تحمل الفرش، وثعلوب يحمل الماء.",
        "قالت مها: «كلٌّ منكم يرسم جزءًا!». فرسم جمّول الصحراء، ونور السماء، وزيزو النجوم.",
        "في المساء انتهت الجدارية، وكانت أجمل مما تخيّلت مها. قال الجميع: «معًا نصنع الجمال!».",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "أمك تحمل أكياسًا ثقيلة. ماذا تفعل؟", choices: [{ label: "أساعدها", pic: "/assets/maha3d/acts/bags.webp" }, { label: "أكمل لعبي", pic: "/assets/maha3d/acts/controller.webp" }, { label: "أنتظر", pic: "/assets/maha3d/acts/hourglass.webp" }], answer: 0, cheer: "أحسنت! المساعدة تفرح القلوب" },
        { prompt: "فريقك يرتّب الفصل. ماذا تفعل؟", choices: [{ label: "أتفرّج", pic: "/assets/maha3d/acts/binoculars.webp" }, { label: "أشارك معهم", pic: "/assets/maha3d/acts/broom.webp" }, { label: "أخرج", pic: "/assets/maha3d/acts/door.webp" }], answer: 1, cheer: "رائع! كلنا نشارك" },
        { prompt: "صديقك لا يفهم الدرس. ماذا تفعل؟", choices: [{ label: "أشرح له", pic: "/assets/maha3d/acts/pointerbook.webp" }, { label: "أضحك", pic: "/assets/maha3d/acts/laugh.webp" }, { label: "أتركه", pic: "/assets/maha3d/acts/footprints.webp" }], answer: 0, cheer: "ممتاز! نتعلّم معًا" },
      ],
    },
  },
  {
    id: "belonging",
    name: "الانتماء الوطني",
    meaning: "أحب وطني وأحافظ عليه",
    color: "#1F9A5B",
    light: "#D4F0E0",
    deep: "#126B3C",
    hero: "jamool",
    page: "palm",
    daily: "حافظ على نظافة حديقة الحيّ",
    story: story("belonging", {
      title: "جمّول ونخلة الحيّ",
      age: "3-5",
      minutes: 3,
      hero: "jamool",
      cover: { sky: "#D4F0E0", ground: "#1F9A5B", orb: "#FFFFFF" },
      lesson: "نحب وطننا حين نحافظ على كل شبر فيه.",
      pages: [
        "في حيّ جمّول نخلة كبيرة يجلس تحتها الجميع.",
        "ذات يوم رأى جمّول أوراقًا وعلبًا حول النخلة. حزن وقال: «هذا بيتنا جميعًا!».",
        "نادى أصدقاءه، فجمعوا الأوراق ووضعوها في السلّة، وسقوا النخلة.",
        "رسمت مها لوحة كتبت عليها: «حيّنا جميل، لنحافظ عليه».",
        "صار الحيّ أنظف وأجمل، ورفرف العلم الأخضر فوق المدرسة، وابتسم الجميع فخرًا بوطنهم.",
      ],
    }),
    game: {
      title: "ماذا تفعل؟",
      rounds: [
        { prompt: "معك ورقة حلوى في الحديقة. أين تضعها؟", choices: [{ label: "في السلّة", pic: "/assets/maha3d/acts/bin.webp" }, { label: "على العشب", pic: "/assets/maha3d/acts/grass.webp" }, { label: "في الشارع", pic: "/assets/maha3d/acts/street.webp" }], answer: 0, cheer: "أحسنت! نحافظ على وطننا نظيفًا" },
        { prompt: "سمعت النشيد الوطني. ماذا تفعل؟", choices: [{ label: "أقف باحترام", pic: "/assets/maha3d/acts/flag.webp" }, { label: "أركض", pic: "/assets/maha3d/acts/shoes.webp" }, { label: "أتكلّم", pic: "/assets/maha3d/acts/speech.webp" }], answer: 0, cheer: "رائع! احترام النشيد حب للوطن" },
        { prompt: "شجرة في الحيّ عطشى. ماذا تفعل؟", choices: [{ label: "أسقيها", pic: "/assets/maha3d/acts/wateringtree.webp" }, { label: "أقطع غصنها", pic: "/assets/maha3d/acts/scissors.webp" }, { label: "لا شيء", pic: "/assets/maha3d/acts/question.webp" }], answer: 0, cheer: "ممتاز! وطننا أخضر بأيدينا" },
      ],
    },
  },
];

export const valueById = (id: string) => gardenValues.find((v) => v.id === id);
