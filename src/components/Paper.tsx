import { useEffect, useRef, useState } from 'react';
import type { Document, Settings } from '../types';
import { dateLabel, fa, money, number, wordAmount } from '../lib/format';
import { docTypes, lineTotal, totals } from '../lib/calculations';
import { BrandMark } from './Brand';

const PAGE_ROWS = 8;

export function Paper({ doc, settings, page = 0 }: { doc: Document; settings: Settings; page?: number }) {
  const total = totals(doc);
  const pages = Math.max(1, Math.ceil(doc.items.length / PAGE_ROWS));
  const items = doc.items.slice(page * PAGE_ROWS, (page + 1) * PAGE_ROWS);
  const last = page === pages - 1;
  return <article className="paper" dir="rtl" aria-label={`${docTypes[doc.type]} ${doc.number}`}>
    <header className="paper-header"><div className="paper-company"><BrandMark size={43} /><div><h1>{settings.name}</h1><p>مدیریت: {settings.manager}</p><small>تأمین و توزیع مواد غذایی</small></div></div><div className="paper-contact"><span>تلفن: <b dir="ltr">{settings.phone}</b></span><span>{settings.address}</span>{(settings.economicCode || settings.nationalId || settings.registration) && <span>{settings.economicCode && `کد اقتصادی: ${settings.economicCode} `}{settings.nationalId && `شناسه ملی: ${settings.nationalId} `}{settings.registration && `شماره ثبت: ${settings.registration}`}</span>}</div></header>
    <div className="paper-title"><div><span>AL NASER • FOOD DISTRIBUTION</span><h2>{docTypes[doc.type]}</h2></div><div className="paper-document-meta"><span>شماره: <b dir="ltr">{doc.number}</b></span><span>تاریخ: <b>{dateLabel(doc.date)}</b></span>{pages > 1 && <span>صفحهٔ {fa(page + 1)} از {fa(pages)}</span>}</div></div>
    <section className="paper-customer"><div><span>خریدار / مشتری:</span><strong>{doc.customerName || '—'}</strong></div><div><span>تلفن:</span><strong dir="ltr">{doc.customerPhone || '—'}</strong></div>{doc.customerAddress && <div><span>آدرس:</span><strong>{doc.customerAddress}</strong></div>}{doc.customerNationalId && <div><span>شناسه ملی:</span><strong>{doc.customerNationalId}</strong></div>}{doc.customerEconomicCode && <div><span>کد اقتصادی:</span><strong>{doc.customerEconomicCode}</strong></div>}</section>
    <table className="paper-table"><thead><tr><th>ردیف</th><th>شرح کالا / خدمات</th><th>واحد</th><th>تعداد</th><th>قیمت واحد</th><th>مبلغ کل</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.id}><td>{fa(page * PAGE_ROWS + index + 1)}</td><td><strong>{item.name}</strong>{item.brand && <small>{item.brand}</small>}</td><td>{item.unit}</td><td>{number(item.quantity)}</td><td>{money(item.price)}</td><td>{money(lineTotal(item))}</td></tr>)}</tbody></table>
    <div className="paper-spacer" />
    {last && <><section className="paper-totals"><div><span>جمع کل کالاها:</span><b>{money(total.subtotal)} تومان</b></div><div><span>تخفیف:</span><b>{money(total.discount)} تومان</b></div><div><span>مالیات ({fa(doc.tax)}٪):</span><b>{money(total.tax)} تومان</b></div><div className="paper-grand"><span>مبلغ قابل پرداخت:</span><b>{money(total.total)} تومان</b></div><p>به حروف: {wordAmount(total.total)} تومان</p></section><section className="paper-notes"><strong>توضیحات و شرایط:</strong><p>{doc.notes || (doc.type === 'quote' ? settings.terms : 'بدون توضیحات اضافی.')}</p>{doc.paymentTerms && <p>شرایط پرداخت: {doc.paymentTerms}</p>}{doc.deliveryTerms && <p>شرایط تحویل: {doc.deliveryTerms}</p>}{doc.type === 'quote' && doc.validUntil && <p>اعتبار تا: {dateLabel(doc.validUntil)}</p>}{doc.type === 'invoice' && doc.dueDate && <p>سررسید پرداخت: {dateLabel(doc.dueDate)}</p>}</section></>}
    <footer className="paper-footer"><div><span>امضا و مهر فروشنده</span><i /></div><div><span>امضا خریدار</span><i /></div><small>با سپاس از اعتماد شما • پخش مواد غذایی آل ناصر</small></footer>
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
