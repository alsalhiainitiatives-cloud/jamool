/* eslint-disable @next/next/no-img-element */
/** The opening screen from the company's design: logo on a night sky, three dots, the Salhia mark. */
export function Splash({ leaving, onTap }: { leaving?: boolean; onTap?: () => void }) {
  return (
    <div className={`k-splash${leaving ? " bye" : ""}`} role="status" aria-label="منصة جمّول الرقمية، جارٍ التحميل" onClick={onTap}>
      <span className="sp-stars" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => <i key={i} />)}
      </span>
      <span className="sp-logo"><img src="/assets/brand/jamool-logo.webp" alt="جمّول" width={640} height={595} /></span>
      <b>منصة جمّول الرقمية</b>
      <span className="sp-dots" aria-hidden="true"><i /><i /><i /></span>
      <small><img src="/assets/salhia-symbol-white.svg" alt="" />الجمعية الأهلية الصالحية بعنيزة</small>
    </div>
  );
}
