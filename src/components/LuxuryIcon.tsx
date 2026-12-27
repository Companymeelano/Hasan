import { useId } from 'react';
import type { ReactNode } from 'react';

export type LuxuryIconKind = 'dashboard' | 'quotes' | 'invoices' | 'customers' | 'products' | 'supplier-quotes' | 'inventory' | 'purchases' | 'orders' | 'returns' | 'receivables' | 'reports' | 'assistant' | 'audit' | 'settings' | 'help' | 'shield' | 'sparkles' | 'sales';
type Tone = 'gold' | 'blue' | 'green' | 'purple' | 'rose' | 'navy';

const tones: Record<Tone, [string, string, string, string]> = {
  gold: ['#fff0b4', '#f4c765', '#c78b29', '#75470d'],
  blue: ['#e2f2ff', '#7eb8ff', '#3978d5', '#214a8e'],
  green: ['#d9fff0', '#75dfb6', '#249d77', '#136149'],
  purple: ['#f2e8ff', '#c8a4fa', '#8b60d4', '#553584'],
  rose: ['#ffe8eb', '#ff9ba8', '#d95e76', '#8b3049'],
  navy: ['#e9f1fb', '#8ba5c7', '#435f87', '#203553'],
};
const kinds: Record<LuxuryIconKind, Tone> = { dashboard: 'gold', quotes: 'gold', invoices: 'blue', customers: 'green', products: 'purple', 'supplier-quotes': 'gold', inventory: 'blue', purchases: 'green', orders: 'blue', returns: 'rose', receivables: 'green', reports: 'purple', assistant: 'purple', audit: 'navy', settings: 'navy', help: 'gold', shield: 'green', sparkles: 'gold', sales: 'green' };

function shape(kind: LuxuryIconKind): ReactNode {
  switch (kind) {
    case 'dashboard': return <><rect x="6" y="7" width="9" height="9" rx="2.4"/><rect x="18" y="7" width="9" height="6" rx="2.2"/><rect x="6" y="19" width="9" height="7" rx="2.2"/><rect x="18" y="16" width="9" height="10" rx="2.4"/><path d="M8 9h5M20 9h5M8 21h5M20 18h5" stroke="white" strokeOpacity=".8" strokeWidth="1.1" strokeLinecap="round"/></>;
    case 'quotes': case 'invoices': return <><path d="M9 4.5h10l6 6V27a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z"/><path d="M19 4.5v6h6" fill="white" fillOpacity=".25" stroke="white" strokeOpacity=".75" strokeWidth="1.2"/><path d="M11 15h10M11 19h10M11 23h6" stroke="white" strokeOpacity=".9" strokeWidth="1.7" strokeLinecap="round"/>{kind === 'invoices' && <><circle cx="24" cy="24" r="5" fill="white" fillOpacity=".25" stroke="white" strokeWidth="1.2"/><path d="m22 24 1.4 1.5 2.6-3" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></>}</>;
    case 'customers': return <><circle cx="13" cy="11" r="4.4"/><path d="M5.5 27v-3.2a7.5 7.5 0 0 1 15 0V27Z"/><circle cx="23" cy="13" r="3.3" fillOpacity=".75"/><path d="M20 27v-3.1a6 6 0 0 1 9-5.2V27Z" fillOpacity=".75"/><path d="M9 22c1-2 3-3 5-3" stroke="white" strokeOpacity=".75" strokeWidth="1.2" strokeLinecap="round"/></>;
    case 'products': return <><path d="m16 4 11 6v13l-11 6L5 23V10Z"/><path d="m5 10 11 6 11-6M16 16v13" stroke="white" strokeOpacity=".8" strokeWidth="1.3"/><path d="m16 4 11 6-11 6-11-6Z" fill="white" fillOpacity=".18"/><path d="m11 7 11 6M11 17v6" stroke="white" strokeOpacity=".65" strokeWidth="1.2" strokeLinecap="round"/></>;
    case 'supplier-quotes': return <><path d="M6 8h13v18H6z"/><path d="M10 12h6M10 16h5M10 20h3" stroke="white" strokeOpacity=".85" strokeWidth="1.5" strokeLinecap="round"/><circle cx="23" cy="21" r="6" fillOpacity=".8"/><path d="m27.2 25.2 3 3" strokeWidth="2.6" strokeLinecap="round"/></>;
    case 'inventory': return <><path d="M4 13 16 5l12 8v14H4Z"/><path d="M4 13h24M11 27V16h10v11M8 16v11M24 16v11" fill="none" stroke="white" strokeOpacity=".85" strokeWidth="1.4" strokeLinecap="round"/><path d="M14 20h4v7h-4z" fill="white" fillOpacity=".25"/></>;
    case 'purchases': return <><path d="M4 8h4l3 15h14l3-11H9" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="13" cy="27" r="2.1"/><circle cx="24" cy="27" r="2.1"/><path d="M18 5v7M14.5 8.5h7" stroke="white" strokeOpacity=".9" strokeWidth="1.7" strokeLinecap="round"/></>;
    case 'orders': return <><path d="M3 10h15v13H3Z"/><path d="M18 14h6l5 6v3H18Z"/><path d="M21 15v5h6" fill="none" stroke="white" strokeOpacity=".8" strokeWidth="1.3"/><circle cx="9" cy="25" r="3"/><circle cx="24" cy="25" r="3"/><path d="M6 14h8" stroke="white" strokeOpacity=".8" strokeWidth="1.4" strokeLinecap="round"/></>;
    case 'returns': return <><path d="M25 9a11 11 0 1 0 2 11" fill="none" strokeWidth="3" strokeLinecap="round"/><path d="M25 4v8h-8" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 16h8M16 12v8" stroke="white" strokeOpacity=".9" strokeWidth="1.6" strokeLinecap="round"/></>;
    case 'receivables': case 'sales': return <><rect x="4" y="9" width="23" height="17" rx="3"/><path d="M5 13h20M18 18h9v5h-9z" fill="white" fillOpacity=".2" stroke="white" strokeOpacity=".8" strokeWidth="1.2"/><circle cx="22" cy="20.5" r="1" fill="white"/><path d="M8 6h13" stroke="white" strokeOpacity=".8" strokeWidth="1.4" strokeLinecap="round"/></>;
    case 'reports': return <><rect x="5" y="18" width="5" height="10" rx="1.5"/><rect x="13" y="12" width="5" height="16" rx="1.5"/><rect x="21" y="6" width="5" height="22" rx="1.5"/><path d="M6 13 13 8l6 1 7-6" fill="none" stroke="white" strokeOpacity=".85" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></>;
    case 'assistant': return <><rect x="6" y="9" width="21" height="18" rx="5"/><path d="M16.5 4v5M3 16v6M30 16v6" strokeWidth="2" strokeLinecap="round"/><circle cx="16.5" cy="4" r="1.6"/><circle cx="12" cy="17" r="2" fill="white"/><circle cx="21" cy="17" r="2" fill="white"/><path d="M12 22h9" stroke="white" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round"/></>;
    case 'audit': return <><circle cx="16" cy="17" r="11"/><path d="M16 10v7l4 3M7 6 4 9M25 6l3 3" fill="none" stroke="white" strokeOpacity=".9" strokeWidth="1.7" strokeLinecap="round"/><path d="M9 25c2 2 4 3 7 3" stroke="white" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round"/></>;
    case 'settings': return <><path d="m16 3 3 4 5-1 2 5 4 3-2 5 1 5-5 2-3 4-5-2-5 1-2-5-4-3 2-5-1-5 5-2Z"/><circle cx="16" cy="16" r="4.3" fill="white" fillOpacity=".9"/><circle cx="16" cy="16" r="2" fillOpacity=".8"/></>;
    case 'help': return <><path d="M6 5h20a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H14l-6 4v-4H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"/><path d="M12 12a4 4 0 1 1 6 3.5c-1 .5-2 1-2 2.5" fill="none" stroke="white" strokeOpacity=".95" strokeWidth="1.8" strokeLinecap="round"/><circle cx="16" cy="21" r="1" fill="white"/></>;
    case 'shield': return <><path d="M16 3 28 8v8c0 7-6 11-12 14C10 27 4 23 4 16V8Z"/><path d="m10 16 4 4 8-8" fill="none" stroke="white" strokeOpacity=".95" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>;
    case 'sparkles': return <><path d="m16 3 3.5 8.5L28 15l-8.5 3.5L16 27l-3.5-8.5L4 15l8.5-3.5Z"/><path d="m26 4 1.2 3.8L31 9l-3.8 1.2L26 14l-1.2-3.8L21 9l3.8-1.2Z" fill="white" fillOpacity=".8"/><path d="M6 25v4M4 27h4" stroke="white" strokeOpacity=".8" strokeWidth="1.4" strokeLinecap="round"/></>;
  }
}

export function LuxuryIcon({ kind, size = 29, tone, className = '' }: { kind: LuxuryIconKind; size?: number; tone?: Tone; className?: string }) {
  const id = useId().replace(/:/g, '');
  const palette = tones[tone || kinds[kind]];
  const gradient = `luxury-${id}`;
  const edge = `luxury-edge-${id}`;
  const shadow = `luxury-shadow-${id}`;
  const highlight = `luxury-highlight-${id}`;
  const artwork = shape(kind);
  return <svg className={`luxury-icon ${className}`} width={size} height={size} viewBox="0 0 34 34" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gradient} x1="6" y1="3" x2="28" y2="31" gradientUnits="userSpaceOnUse"><stop stopColor={palette[0]}/><stop offset=".3" stopColor={palette[1]}/><stop offset=".72" stopColor={palette[2]}/><stop offset="1" stopColor={palette[3]}/></linearGradient>
      <linearGradient id={edge} x1="5" y1="4" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop stopColor={palette[2]}/><stop offset="1" stopColor={palette[3]}/></linearGradient>
      <linearGradient id={highlight} x1="7" y1="3" x2="24" y2="28" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
      <filter id={shadow} x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.4" floodColor={palette[3]} floodOpacity=".28"/></filter>
    </defs>
    <g filter={`url(#${shadow})`} stroke={`url(#${edge})`} strokeWidth="1.05" strokeLinejoin="round" fill={`url(#${gradient})`}>
      {artwork}
    </g>
    <path d="M7 5.5c4-2 11-2.4 16-.5" stroke={`url(#${highlight})`} strokeWidth="1.1" strokeLinecap="round" opacity=".65"/>
  </svg>;
}
