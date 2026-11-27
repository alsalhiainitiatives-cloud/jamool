/**
 * Verse-by-verse recitation audio. Sheikh Mahmoud Khalil Al-Husary's
 * murattal (Hafs), a standard teaching recitation, served by EveryAyah.
 * Files are named SSSAAA.mp3 (surah, verse).
 */
export const reciter = {
  name: "الشيخ محمود خليل الحصري",
  source: "everyayah.com",
  base: "https://everyayah.com/data/Husary_128kbps",
};

const pad = (n: number) => String(n).padStart(3, "0");

export const ayahAudio = (surah: number, ayah: number) => `${reciter.base}/${pad(surah)}${pad(ayah)}.mp3`;

/** The basmala recited before every surah except Al-Fatihah (where it is verse 1). */
export const basmalaAudio = ayahAudio(1, 1);
