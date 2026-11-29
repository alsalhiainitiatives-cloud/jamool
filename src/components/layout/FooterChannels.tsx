const brands = {
  x: "M3 3h4.4l5.1 6.7L18.5 3H21l-7.3 8.4L21.7 22h-4.4l-5.6-7.4L5.2 22H2.7l7.8-9L3 3Zm3.2 1.6 12 15.8h1.1L7.3 4.6H6.2Z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.4-3.7a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z",
  youtube: "M4 5c4-.6 12-.6 16 0 1.4.2 2 1 2.2 2.2.4 2.9.4 6.7 0 9.6-.2 1.3-.8 2-2.2 2.2-4 .6-12 .6-16 0-1.4-.2-2-1-2.2-2.2-.4-2.9-.4-6.7 0-9.6C2 6 2.6 5.2 4 5Zm6 3.4v7.2l6-3.6-6-3.6Z",
  facebook: "M14 22v-9h3l.5-3H14V8.4c0-1 .3-1.4 1.7-1.4H18V3.2A16 16 0 0 0 15 3c-3.1 0-5 1.8-5 5v2H7v3h3v9h4Z",
  tiktok: "M14 2h3c.4 2.3 1.7 3.5 4 4v3c-1.5-.1-2.8-.6-4-1.4v7.3a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3V2Z",
  whatsapp: "M12 2a10 10 0 0 0-8.7 15L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 1 1-4.5 14.6l-2.7.7.7-2.6A8 8 0 0 1 12 4ZM9 7.5c-.4 0-1.3.6-1.3 1.8 0 2.5 3.4 5.8 5.8 6.4 1.4.4 2.7-.4 2.7-1.4 0-.3-1.8-1.3-2.2-1.3-.3 0-.6.6-.9.8-1.2-.3-2.6-1.7-3-2.9.3-.3.8-.7.7-1-.1-.3-.7-2.4-1.8-2.4Z",
  apple: "M16.9 2c.3 1.6-.4 3.2-1.3 4.2-.9 1-2.2 1.6-3.6 1.4-.1-1.4.5-2.8 1.4-3.8A5 5 0 0 1 16.9 2Zm3.6 16c-.6 1.5-2.1 4-3.8 4-1.2 0-1.6-.7-3.2-.7s-2.2.7-3.3.7c-1.8 0-4.5-3.7-5.1-6.7-.8-4.1 1.2-7.3 4.2-7.3 1.3 0 2.4.7 3.3.7 1 0 2.3-.8 3.7-.8 1.7 0 3 .7 3.9 1.9-3.1 1.8-2.7 6.5.3 8.2Z",
  play: "M4 3.8v16.4l8.1-8.2L4 3.8ZM6.5 3l7 7.2 2.5-2.5L6.5 3Zm.1 18 9.4-4.7-2.5-2.5L6.6 21Zm8.7-9 2.8 2.8 3-1.5a1.5 1.5 0 0 0 0-2.6l-3-1.5-2.8 2.8Z",
} as const;

function Brand({ name, size = 24 }: { name: keyof typeof brands; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"><path d={brands[name]} fill="currentColor" fillRule="evenodd" /></svg>;
}

const socials = [
  { name: "x", label: "الجمعية الصالحية على X", url: "https://x.com/alsalhiasa" },
  { name: "instagram", label: "إنستغرام", url: process.env.JAMOOL_INSTAGRAM_URL },
  { name: "youtube", label: "يوتيوب", url: process.env.JAMOOL_YOUTUBE_URL },
  { name: "facebook", label: "فيسبوك", url: process.env.JAMOOL_FACEBOOK_URL },
  { name: "tiktok", label: "تيك توك", url: process.env.JAMOOL_TIKTOK_URL },
  { name: "whatsapp", label: "واتساب", url: process.env.JAMOOL_WHATSAPP_URL },
] as const;

function verifiedUrl(value: string | undefined, host: string) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && (url.hostname === host || url.hostname === `www.${host}`)) return url.href;
  } catch { /* A missing or invalid URL keeps the badge unavailable. */ }
}

const hosts = { x: "x.com", instagram: "instagram.com", youtube: "youtube.com", facebook: "facebook.com", tiktok: "tiktok.com", whatsapp: "wa.me" };

export function FooterChannels() {
  const stores = [
    { name: "play", title: "Google Play", href: verifiedUrl(process.env.JAMOOL_GOOGLE_PLAY_URL, "play.google.com") },
    { name: "apple", title: "App Store", href: verifiedUrl(process.env.JAMOOL_APP_STORE_URL, "apps.apple.com") },
  ] as const;
  return (
    <div>
      <h2 className="footer-heading">تابعنا</h2>
      <div className="footer-socials">
        {socials.map(({ name, label, url }) => {
          const href = verifiedUrl(url, hosts[name]);
          return href ? <a key={name} href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer"><Brand name={name} size={20} /></a> : <span key={name} className="footer-social-pending" aria-label={`${label} · الرابط غير متاح حاليًا`} role="img" title={`${label} · الرابط غير متاح حاليًا`}><Brand name={name} size={20} /></span>;
        })}
        <a className="footer-org-link" href="https://www.salhia.org.sa/" target="_blank" rel="noopener noreferrer">موقع الجمعية</a>
      </div>
      <h2 className="footer-heading mt-6">حمّل تطبيق جمّول</h2>
      <div className="footer-stores">
        {stores.map(({ name, title, href }) => {
          const badge = <><Brand name={name} size={25} /><span><small>{href ? "حمّل من" : "غير متاح حاليًا"}</small><b dir="ltr">{title}</b></span></>;
          return href ? <a key={name} className="footer-store" href={href} target="_blank" rel="noopener noreferrer">{badge}</a> : <span key={name} className="footer-store" aria-disabled="true">{badge}</span>;
        })}
      </div>
    </div>
  );
}
