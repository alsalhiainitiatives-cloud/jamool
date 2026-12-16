/** Platform sections that exist inside the app under /app/<section>. */
const SECTIONS = ["stories", "learn", "noor", "games", "art", "values", "competitions", "ai", "thaloob", "explore", "achievements", "parents", "privacy", "terms", "contact", "account", "room"];

/**
 * Section landing pages of the website are replaced, inside the app, by the
 * app's own Library (a tab per section) and profile screens.
 */
export const HUB_TO_APP: Record<string, string> = {
  stories: "/app/library?tab=stories",
  learn: "/app/library?tab=learn",
  noor: "/app/library?tab=surahs",
  games: "/app/library?tab=games",
  art: "/app/library?tab=art",
  ai: "/app/library?tab=ai",
  values: "/app/library?tab=values",
  competitions: "/app/library?tab=competitions",
  thaloob: "/app/library?tab=games",
  explore: "/app/library",
  achievements: "/app/me",
  "noor/letters": "/app/library?tab=learn",
  "noor/numbers": "/app/library?tab=learn",
  "noor/tardeed": "/app/library?tab=surahs",
  "noor/tasmee": "/app/library?tab=surahs",
};

/** Platform page → the same page inside the kids' app; anything else is left alone. */
export const appHref = (href: string) => {
  if (!href.startsWith("/") || href.startsWith("/app")) return href;
  if (href === "/") return "/app";
  const [path, ...rest] = href.split(/(?=[?#])/);
  const parts = path.split("/").filter(Boolean);
  const key = parts.join("/");
  if (parts.length <= 2 && HUB_TO_APP[key]) return HUB_TO_APP[key];
  void rest;
  return SECTIONS.includes(parts[0]) ? `/app${href}` : href;
};
