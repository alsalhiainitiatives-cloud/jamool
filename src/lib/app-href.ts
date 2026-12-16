/** Platform page → the same page inside the kids' app (served under /app/p). */
export const appHref = (href: string) => {
  if (!href.startsWith("/") || href.startsWith("/app")) return href;
  return href === "/" ? "/app" : `/app/p${href}`;
};
