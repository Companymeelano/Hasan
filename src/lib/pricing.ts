import type { BaseUnit, SupplierQuote } from '../types';
import { en, normalize } from './format';

export const baseUnitLabels: Record<BaseUnit, string> = { kg: 'کیلوگرم', liter: 'لیتر', unit: 'عدد' };
export function parsePackaging(value: string): { baseUnit: BaseUnit; unitSize: number } | null {
  const text = en(value).toLowerCase().replace(/٫/g, '.').replace(/٬|،/g, '').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/,/g, '').replace(/×|x|\*/g, ' × ').replace(/\s+/g, ' ').trim(); if (!text) return null;
  const amount = (raw: string) => Number(raw); const unit = (value: string): BaseUnit => /گرم|کیلو|kg|g\b/.test(value) ? 'kg' : /لیتر|لیتری|سی\s*سی|ml|l\b/.test(value) ? 'liter' : 'unit'; const factor = (value: string) => /میلی|سی\s*سی|ml/.test(value) || /گرم|g\b/.test(value) && !/کیلو|kg/.test(value) ? .001 : 1;
  const multi = text.match(/(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)\s*(گرم|گرمی|کیلوگرم|کیلویی|کیلو|لیتر|لیتری|میلی\s*لیتر|سی\s*سی|kg|ml|g\b|l\b)/); if (multi) { const size = amount(multi[1]) * amount(multi[2]) * factor(multi[3]); return size > 0 ? { baseUnit: unit(multi[3]), unitSize: size } : null; }
  const single = text.match(/(\d+(?:\.\d+)?)\s*(گرم|گرمی|کیلوگرم|کیلویی|کیلو|لیتر|لیتری|میلی\s*لیتر|سی\s*سی|kg|ml|g\b|l\b)/); if (!single) return null; const size = amount(single[1]) * factor(single[2]); return size > 0 ? { baseUnit: unit(single[2]), unitSize: size } : null;
}
export function quoteBase(quote: Pick<SupplierQuote, 'baseUnit' | 'unitSize' | 'packaging'>) { if (quote.baseUnit && (quote.unitSize || 0) > 0) return { baseUnit: quote.baseUnit, unitSize: quote.unitSize! }; return parsePackaging(quote.packaging || ''); }
export function effectivePrice(quote: SupplierQuote) { return Math.round(quote.price + (quote.shippingCost || 0) / Math.max(1, quote.minimumOrder || 1)); }
export function pricePerBase(quote: SupplierQuote) { const base = quoteBase(quote); return base ? effectivePrice(quote) / base.unitSize : null; }
export function quoteGroupKey(quote: SupplierQuote) { const base = quoteBase(quote); return normalize(`${quote.productName}|${quote.brand}|${quote.supplier}|${base?.baseUnit || quote.unit}|${base ? '' : quote.packaging}`); }
export function quoteLatestKey(quote: SupplierQuote) { const base = quoteBase(quote); return normalize(`${quoteGroupKey(quote)}|${base?.unitSize || quote.packaging}`); }
export function quoteCompareKey(quote: SupplierQuote) { const base = quoteBase(quote); return normalize(`${quote.productName}|${base?.baseUnit || quote.unit}|${base ? '' : quote.packaging}`); }
export function quoteDuplicateKey(quote: SupplierQuote) { return normalize(`${quoteLatestKey(quote)}|${quote.date}|${quote.price}|${quote.shippingCost || 0}|${quote.minimumOrder || 1}`); }
export function latestQuotes(quotes: SupplierQuote[]) { const latest = new Map<string, SupplierQuote>(); for (const quote of [...quotes].sort((a, b) => b.date.localeCompare(a.date))) { const key = quoteLatestKey(quote); if (!latest.has(key)) latest.set(key, quote); } return Array.from(latest.values()); }
export function quoteHistory(quotes: SupplierQuote[], quote: SupplierQuote) { return quotes.filter((entry) => quoteGroupKey(entry) === quoteGroupKey(quote)).sort((a, b) => b.date.localeCompare(a.date)); }
export function priceChange(quotes: SupplierQuote[], quote: SupplierQuote) { const history = quoteHistory(quotes, quote); const previous = history.find((entry) => entry.id !== quote.id && entry.date < quote.date); if (!previous) return null; const current = pricePerBase(quote) ?? effectivePrice(quote); const old = pricePerBase(previous) ?? effectivePrice(previous); if (!old) return null; return Math.round((current - old) / old * 100); }
