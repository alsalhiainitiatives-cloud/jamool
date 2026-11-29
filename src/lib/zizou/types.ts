export const modes = ["original", "adaptation", "film"] as const;
export type ZizouMode = (typeof modes)[number];

export const styles = [
  { id: "watercolor", label: "ألوان مائية", description: "soft watercolor washes, warm paper texture and luminous children's book illustration" },
  { id: "flat", label: "رسوم ثنائية الأبعاد", description: "hand-drawn 2D cartoon, expressive shapes and clean graphic lines" },
  { id: "three-d", label: "رسوم ثلاثية الأبعاد", description: "original stylized 3D family-animation look, expressive faces and warm cinematic lighting" },
  { id: "clay", label: "صلصال", description: "handmade clay stop-motion aesthetic, soft studio lighting and tactile sets" },
  { id: "oil", label: "رسم زيتي", description: "rich painterly oils and expressive brushwork, illustrated picture-book feel" },
  { id: "realistic", label: "واقعية سينمائية", description: "lifelike child-safe editorial photography with natural light and a gentle cinematic mood" },
] as const;

export const voices = [
  { id: "narrator", label: "راوٍ", modelVoice: "cedar" },
  { id: "narratress", label: "راوية", modelVoice: "marin" },
] as const;

export const audiences = [
  { id: "early", label: "٤–٦ سنوات", words: "20–35 words", scenes: 3 },
  { id: "young", label: "٧–٩ سنوات", words: "30–50 words", scenes: 4 },
  { id: "older", label: "١٠–١٥ سنة", words: "45–70 words", scenes: 5 },
] as const;

export const MAX_COMPANIONS = 10;
export const characterKinds = ["boy", "girl", "animal"] as const;
export type CharacterKind = (typeof characterKinds)[number];

export const animalSpecies = [
  { id: "rabbit", label: "أرنب" },
  { id: "fox", label: "ثعلب" },
  { id: "cat", label: "قط" },
  { id: "dog", label: "كلب" },
  { id: "lion", label: "أسد" },
  { id: "bird", label: "طائر" },
  { id: "horse", label: "حصان" },
  { id: "bear", label: "دب" },
  { id: "turtle", label: "سلحفاة" },
] as const;
export type AnimalSpecies = (typeof animalSpecies)[number]["id"];

export type StoryOptions = {
  mode: ZizouMode;
  hero: string;
  gender: CharacterKind;
  animal?: AnimalSpecies;
  supporting: { name: string; role: string; gender?: CharacterKind; animal?: AnimalSpecies }[];
  audience: (typeof audiences)[number]["id"];
  style: (typeof styles)[number]["id"];
  voice: (typeof voices)[number]["id"];
  idea: string;
  sourceId: string;
  consent: boolean;
};

export type CatalogItem = { id: string; title: string; author: string; blurb: string; cover?: string; sample?: boolean };
export type SourceStory = CatalogItem & { text: string };
export type StoryScene = { title: string; text: string; art: string };
export type ZizouStory = {
  title: string;
  summary: string;
  scenes: StoryScene[];
  attribution?: Pick<CatalogItem, "title" | "author" | "sample">;
};

export type SceneMedia = { image?: string; audio?: string; loading: boolean };
