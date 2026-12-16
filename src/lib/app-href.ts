/** Platform sections that exist inside the app under /app/<section>. */
const SECTIONS = ["stories", "learn", "noor", "games", "art", "values", "competitions", "ai", "thaloob", "explore", "achievements", "parents", "privacy", "terms", "contact", "account", "room"];

/** Platform page → the same page inside the kids' app; anything else is left alone. */
export const appHref = (href: string) => {
  if (!href.startsWith("/") || href.startsWith("/app")) return href;
  if (href === "/") return "/app";
  const first = href.split(/[/?#]/)[1];
  return SECTIONS.includes(first) ? `/app${href}` : href;
};
