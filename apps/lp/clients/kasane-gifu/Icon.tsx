import type { ReactNode } from "react";

/** 線画アイコン（24×24）。色は文字色に従う。 */
const paths: Record<string, ReactNode> = {
  check: <path d="M5 12.5l4.2 4.2L19 6.8" strokeWidth={2.4} />,
  arrow: (
    <>
      <circle cx="12" cy="12" r="12" fill="currentColor" fillOpacity={0.25} stroke="none" />
      <path d="M7 12h10M13 8l4 4-4 4" strokeWidth={1.8} />
    </>
  ),
  reformer: (
    <>
      <rect x="3" y="14" width="18" height="3" rx="1" />
      <path d="M5 17v3M19 17v3" />
      <path d="M6 14V9a1 1 0 011-1h4" />
    </>
  ),
  hanger: (
    <>
      <path d="M12 3.5a2.2 2.2 0 112.4 2.2c-1.2.3-2.4 1-2.4 2.3v.7" />
      <path d="M12 8.7l8.6 6.1c.9.6.4 2-.7 2H4.1c-1.1 0-1.6-1.4-.7-2z" />
    </>
  ),
  car: (
    <>
      <path d="M4 12.5l1.9-5a1.5 1.5 0 011.4-1h9.4a1.5 1.5 0 011.4 1l1.9 5" />
      <rect x="3" y="12.5" width="18" height="5" rx="1.2" />
      <path d="M5.5 17.5v2M18.5 17.5v2M6.5 15h1.5M16 15h1.5" />
    </>
  ),
  bag: (
    <>
      <path d="M5.5 8h13l-1 12h-11z" />
      <path d="M9 8V6.5a3 3 0 016 0V8" />
    </>
  ),
};

export default function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name]}
    </svg>
  );
}
