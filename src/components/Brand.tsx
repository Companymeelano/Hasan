export function BrandMark({ size = 48 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" className="brand-mark">
    <path d="M48 12 78 29v38L48 84 18 67V29L48 12Z" stroke="currentColor" strokeWidth="2" />
    <path d="M48 19 72 33v30L48 77 24 63V33L48 19Z" stroke="currentColor" strokeOpacity=".35" />
    <path d="M33 62 47 29h3l14 33M38 51h21M44 62h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M48 38v23M48 47c-7 0-11-4-11-9 6 0 10 4 11 9Zm0 8c7 0 11-4 11-9-6 0-10 4-11 9ZM48 38c-4-3-5-6-4-10 4 3 5 6 4 10Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M29 70h38" stroke="currentColor" strokeOpacity=".6" strokeLinecap="round" />
  </svg>;
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={`brand ${compact ? 'compact' : ''}`}><BrandMark size={compact ? 43 : 57} /><div><strong>آل ناصر</strong><span>پخش مواد غذایی</span></div></div>;
}
