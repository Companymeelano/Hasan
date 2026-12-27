import { useEffect, useRef, useState } from 'react';
import type { Document, Settings } from '../types';
import { dateLabel, fa, money, number, wordAmount } from '../lib/format';
import { docTypes, lineTotal, totals } from '../lib/calculations';
import { BrandMark } from './Brand';

export const PAGE_ROWS = 8;

export function Paper({ doc, settings, page = 0 }: { doc: Document; settings: Settings; page?: number }) {
  const total = totals(doc);
  const pages = Math.max(1, Math.ceil(doc.items.length / PAGE_ROWS));
  const currentPage = Math.min(Math.max(page, 0), pages - 1);
  const items = doc.items.slice(currentPage * PAGE_ROWS, (currentPage + 1) * PAGE_ROWS);
  const last = currentPage === pages - 1;
  const identifiers = [settings.economicCode && `کد اقتصادی: ${settings.economicCode}`, settings.nationalId && `شناسه ملی: ${settings.nationalId}`, settings.registration && `شماره ثبت: ${settings.registration}`].filter(Boolean);
  return <article className={`paper paper-${doc.type}`} dir="rtl" aria-label={`${docTypes[doc.type]} ${doc.number}`}>
    <div className="paper-top-rule" aria-hidden="true" />
    <header className="paper-header">
      <div className="paper-company"><BrandMark size={53} /><div><h1>{settings.name}</h1><p>مدیریت: {settings.manager}</p><small>تأمین و توزیع مواد غذایی</small></div></div>
      <div className="paper-header-label"><span>AL NASER</span><small>FOOD DISTRIBUTION</small></div>
    </header>
    {identifiers.length > 0 && <div className="paper-identifiers">{identifiers.map((identifier) => <span key={identifier}>{identifier}</span>)}</div>}
    <div className="paper-title"><div><span>{doc.type === 'quote' ? 'QUOTATION / SALES DOCUMENT' : 'INVOICE / SALES DOCUMENT'}</span><h2>{docTypes[doc.type]}</h2></div><div className="paper-document-meta"><span>شماره سند <b dir="ltr">{doc.number}</b></span><span>تاریخ صدور <b>{dateLabel(doc.date)}</b></span>{pages > 1 && <span>صفحهٔ <b>{fa(currentPage + 1)} از {fa(pages)}</b></span>}</div></div>
    <section className="paper-customer"><div className="paper-section-label">مشخصات خریدار / مشتری</div><div className="paper-customer-grid"><div><span>نام خریدار:</span><strong>{doc.customerName || '—'}</strong></div><div><span>تلفن:</span><strong dir="ltr">{doc.customerPhone || '—'}</strong></div>{doc.customerAddress && <div className="paper-customer-address"><span>آدرس:</span><strong>{doc.customerAddress}</strong></div>}{doc.customerNationalId && <div><span>شناسه ملی:</span><strong>{doc.customerNationalId}</strong></div>}{doc.customerEconomicCode && <div><span>کد اقتصادی:</span><strong>{doc.customerEconomicCode}</strong></div>}</div></section>
    <table className="paper-table"><thead><tr><th>ردیف</th><th>شرح کالا / خدمات</th><th>واحد</th><th>تعداد</th><th>قیمت واحد</th><th>مبلغ کل</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.id}><td>{fa(currentPage * PAGE_ROWS + index + 1)}</td><td><strong>{item.name}</strong>{item.brand && <small>{item.brand}</small>}</td><td>{item.unit}</td><td>{number(item.quantity)}</td><td>{money(item.price)}</td><td>{money(lineTotal(item))}</td></tr>)}</tbody></table>
    <div className="paper-spacer" />
    {last ? <><section className="paper-totals"><div><span>جمع کل کالاها:</span><b>{money(total.subtotal)} <small>تومان</small></b></div><div><span>تخفیف:</span><b>{money(total.discount)} <small>تومان</small></b></div><div><span>مالیات ({fa(doc.tax)}٪):</span><b>{money(total.tax)} <small>تومان</small></b></div><div className="paper-grand"><span>مبلغ قابل پرداخت:</span><b>{money(total.total)} <small>تومان</small></b></div><p><strong>به حروف:</strong> {wordAmount(total.total)} تومان</p></section><section className="paper-notes"><strong>توضیحات و شرایط</strong><p>{doc.notes || (doc.type === 'quote' ? settings.terms : 'بدون توضیحات اضافی.')}</p>{doc.paymentTerms && <p>شرایط پرداخت: {doc.paymentTerms}</p>}{doc.deliveryTerms && <p>شرایط تحویل: {doc.deliveryTerms}</p>}{doc.type === 'quote' && doc.validUntil && <p>اعتبار تا: {dateLabel(doc.validUntil)}</p>}{doc.type === 'invoice' && doc.dueDate && <p>سررسید پرداخت: {dateLabel(doc.dueDate)}</p>}</section></> : <p className="paper-continuation">ادامهٔ کالاها در صفحهٔ بعد • جمع کل در صفحهٔ پایانی درج می‌شود.</p>}
    <footer className="paper-footer"><div className="paper-signatures"><div><span>امضا و مهر فروشنده</span><i /></div><div><span>امضا خریدار</span><i /></div></div><small>با سپاس از اعتماد شما • {settings.name}</small><div className="paper-footer-contact"><div><span>آدرس مجموعه:</span> <strong>{settings.address || '—'}</strong></div>{settings.phone && <div><span>تلفن:</span> <b dir="ltr">{settings.phone}</b></div>}</div></footer>
  </article>;
}

export function PaperPreview({ doc, settings }: { doc: Document; settings: Settings }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 559.37));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div className="paper-preview" ref={ref}><div className="paper-scale" style={{ transform: `scale(${scale})` }}><Paper doc={doc} settings={settings} /></div></div>;
}

export function PrintDocument({ doc, settings }: { doc: Document | null; settings: Settings }) {
  if (!doc) return null;
  return <div className="print-root">{Array.from({ length: Math.max(1, Math.ceil(doc.items.length / PAGE_ROWS)) }, (_, page) => <Paper key={page} doc={doc} settings={settings} page={page} />)}</div>;
}
