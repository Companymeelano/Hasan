import { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowLeft, ArrowUpLeft, ChartNoAxesCombined, ChevronLeft, ChevronRight, Download, Ellipsis, FileCheck2, Filter, Maximize2, Pencil, Plus, Printer, RotateCcw, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { Data, Document, Page } from '../types';
import { dateLabel, fa, jalali, matches, money } from '../lib/format';
import { docTypes, statuses, totals } from '../lib/calculations';
import { PaperPreview } from './Paper';
import { DocumentIcon, Empty, PageHeading, StatusBadge } from './UI';
import { LuxuryIcon } from './LuxuryIcon';
import { can } from '../lib/access';

interface Props {
  data: Data;
  page: Page;
  selected: Document | null;
  onSelect: (doc: Document) => void;
  onNew: (type?: 'quote' | 'invoice') => void;
  onEdit: (doc: Document) => void;
  onDelete: (doc: Document) => void;
  onCancel?: (doc: Document) => void;
  onPrint: (doc: Document) => void;
  onPreview: (doc: Document) => void;
  onNavigate: (page: Page) => void;
  onExport: () => void;
}

function MiniBars({ color }: { color: string }) {
  return <svg className="mini-bars" viewBox="0 0 75 29" aria-hidden="true"><path d="M2 25 12 20 22 23 32 13 42 17 52 8 62 12 73 3" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 25 12 20 22 23 32 13 42 17 52 8 62 12 73 3v26H2Z" fill={color} opacity=".10"/></svg>;
}

export function Dashboard({ data, page, selected, onSelect, onNew, onEdit, onDelete, onCancel, onPrint, onPreview, onNavigate, onExport }: Props) {
  const dashboard = page === 'dashboard';
  const type = page === 'quotes' ? 'quote' : page === 'invoices' ? 'invoice' : undefined;
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [index, setIndex] = useState(0);
  const [menu, setMenu] = useState<string | null>(null);
  const [sort, setSort] = useState(false);
  useEffect(() => { setTab('all'); setSearch(''); setStatus('all'); setIndex(0); setMenu(null); }, [page]);
  useEffect(() => { setIndex(0); }, [tab, search, status, sort]);
  const filtered = useMemo(() => data.documents.filter((doc) => (!type || doc.type === type) && (tab === 'all' || doc.type === tab) && (status === 'all' || doc.status === status) && matches(`${doc.number} ${doc.customerName} ${doc.items.map((item) => `${item.name} ${item.brand}`).join(' ')}`, search)).sort((a, b) => sort ? a.date.localeCompare(b.date) || a.number.localeCompare(b.number) : b.date.localeCompare(a.date) || b.number.localeCompare(a.number)), [data.documents, type, tab, search, status, sort]);
  useEffect(() => { if (filtered.length && (!selected || !filtered.some((doc) => doc.id === selected.id))) onSelect(filtered[0]); }, [filtered, selected, onSelect]);
  const limit = 6;
  const pages = Math.max(1, Math.ceil(filtered.length / limit));
  useEffect(() => { if (index >= pages) setIndex(pages - 1); }, [index, pages]);
  const visible = filtered.slice(index * limit, (index + 1) * limit);
  const currentMonth = jalali().slice(0, 7);
  const invoices = data.documents.filter((doc) => doc.type === 'invoice' && doc.status !== 'cancelled' && jalali(doc.date).slice(0, 7) === currentMonth);
  const open = data.documents.filter((doc) => doc.type === 'quote' && !['approved', 'cancelled'].includes(doc.status));
  const sales = invoices.reduce((sum, doc) => sum + totals(doc).total, 0);
  const quoteProducts = new Set(data.supplierQuotes.map((quote) => quote.productName));
  const title = dashboard ? 'نمای کلی کسب‌وکار' : page === 'quotes' ? 'پیش‌فاکتورها' : 'فاکتورها';
  return <>
    <PageHeading eyebrow={dashboard ? 'پخش مواد غذایی آل ناصر' : 'مدیریت اسناد فروش'} title={title} description={dashboard ? 'سلام حسن، به پنل مدیریت فروش خود خوش آمدید.' : page === 'quotes' ? 'پیش‌فاکتورهای مشتریان را ایجاد، ویرایش و برای آن‌ها ارسال کنید.' : 'فاکتورهای صادرشده را مدیریت کنید و در قالب رسمی چاپ کنید.'}>
      <button className="button secondary export-button" onClick={onExport}><Download size={18} />خروجی Excel</button>{can(data, 'sales') && <button className="button primary" onClick={() => onNew(type || 'quote')}><Plus size={21} strokeWidth={2.3} />{type === 'invoice' ? 'فاکتور جدید' : 'پیش‌فاکتور جدید'}</button>}
    </PageHeading>
    {dashboard && <div className="metrics"><div className="metric"><div className="metric-top"><span className="metric-icon gold"><LuxuryIcon kind="invoices" tone="gold" size={31} /></span><span>فاکتورهای این ماه</span><Ellipsis size={20} /></div><div className="metric-value"><strong>{fa(invoices.length)}</strong><span>فاکتور</span></div><div className="metric-bottom"><span><i className="dot gold" />ثبت‌شده در ماه جاری</span><MiniBars color="var(--gold)" /></div></div>
      <div className="metric"><div className="metric-top"><span className="metric-icon green"><LuxuryIcon kind="sales" size={31} /></span><span>فروش این ماه</span><Ellipsis size={20} /></div><div className="metric-value"><strong>{new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(sales / 1000000)}</strong><span>میلیون تومان</span></div><div className="metric-bottom"><span><i className="dot green" />مجموع فاکتورهای این ماه</span><MiniBars color="var(--green)" /></div></div>
      <div className="metric"><div className="metric-top"><span className="metric-icon blue"><LuxuryIcon kind="quotes" tone="blue" size={31} /></span><span>پیش‌فاکتورهای باز</span><Ellipsis size={20} /></div><div className="metric-value"><strong>{fa(open.length)}</strong><span>پیش‌فاکتور</span></div><div className="metric-bottom"><span><i className="dot blue" />در انتظار تأیید یا ارسال</span><MiniBars color="var(--blue)" /></div></div>
      <div className="metric"><div className="metric-top"><span className="metric-icon purple"><LuxuryIcon kind="reports" size={31} /></span><span>استعلام‌های قیمت</span><Ellipsis size={20} /></div><div className="metric-value"><strong>{fa(data.supplierQuotes.length)}</strong><span>استعلام</span></div><div className="metric-bottom"><span><i className="dot purple" />{fa(quoteProducts.size)} محصول در حال مقایسه</span><MiniBars color="var(--purple)" /></div></div></div>}
    <div className="dashboard-grid"><section className="panel documents-panel"><div className="panel-heading"><div><h2>{dashboard ? 'آخرین اسناد' : title}<span>{fa(filtered.length)}</span></h2><p>{dashboard ? 'مدیریت و پیگیری پیش‌فاکتورها و فاکتورها' : 'برای مشاهدهٔ جزئیات روی هر سند کلیک کنید.'}</p></div>{(dashboard || can(data, 'sales')) && <button className="text-button" onClick={() => dashboard ? onNavigate('quotes') : onNew(type || 'quote')}>{dashboard ? 'مشاهدهٔ همه' : 'ایجاد سند'}<ArrowLeft size={17} /></button>}</div>
      <div className="table-toolbar"><div className="tabs"><button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>{type ? 'همهٔ اسناد' : 'همه'}</button>{!type && <><button className={tab === 'quote' ? 'active' : ''} onClick={() => setTab('quote')}>پیش‌فاکتور</button><button className={tab === 'invoice' ? 'active' : ''} onClick={() => setTab('invoice')}>فاکتور</button></>}</div><div className="table-tools"><label className="table-search"><Search size={17} /><input aria-label="جستجو در اسناد" placeholder="جستجو در اسناد..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="filter-select" title="فیلتر وضعیت"><SlidersHorizontal size={18} /><select aria-label="فیلتر وضعیت" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">همهٔ وضعیت‌ها</option>{Object.entries(statuses).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label></div></div>
      <div className="table-scroll"><table className="data-table documents-table"><thead><tr><th>شماره / نوع</th><th>مشتری</th><th><button onClick={() => setSort(!sort)} title="مرتب‌سازی بر اساس تاریخ">تاریخ <ChevronLeft size={13} className={sort ? 'rotate-up' : 'rotate-down'} /></button></th><th>مبلغ <small>(تومان)</small></th><th>وضعیت</th><th /></tr></thead><tbody>{visible.map((doc) => <tr key={doc.id} className={selected?.id === doc.id ? 'selected' : ''} onClick={() => onSelect(doc)}><td><div className="document-cell"><DocumentIcon invoice={doc.type === 'invoice'} /><div><strong dir="ltr">{doc.number}</strong><small>{docTypes[doc.type]}</small></div></div></td><td><strong className="customer-name">{doc.customerName}</strong></td><td className="date-cell">{dateLabel(doc.date, false)}</td><td className="amount-cell">{money(totals(doc).total)}</td><td><StatusBadge status={doc.status} /></td><td className="row-action"><button className="icon-button" aria-label={`عملیات ${doc.number}`} onClick={(event) => { event.stopPropagation(); setMenu(menu === doc.id ? null : doc.id); }}><Ellipsis size={20} /></button>{menu === doc.id && <div className="row-menu">{can(data, 'sales') && (doc.status !== 'cancelled' || can(data, 'cancelInvoice')) && <button onClick={(event) => { event.stopPropagation(); setMenu(null); onEdit(doc); }}><Pencil size={16} />ویرایش</button>}<button onClick={(event) => { event.stopPropagation(); setMenu(null); onPrint(doc); }}><Printer size={16} />چاپ / PDF</button>{doc.type === 'invoice' && doc.status !== 'cancelled' && can(data, 'cancelInvoice') && onCancel && <button className="danger-text" onClick={(event) => { event.stopPropagation(); setMenu(null); onCancel(doc); }}><RotateCcw size={16} />ابطال فاکتور</button>}{(doc.type === 'invoice' ? can(data, 'cancelInvoice') : can(data, 'sales')) && <button className="danger-text" onClick={(event) => { event.stopPropagation(); setMenu(null); onDelete(doc); }}><Trash2 size={16} />حذف</button>}</div>}</td></tr>)}</tbody></table></div>
      {!filtered.length && <Empty title="سندی پیدا نشد" description="می‌توانید سند جدیدی ایجاد کنید یا فیلترها را تغییر دهید." action={can(data, 'sales') ? <button className="button secondary small" onClick={() => onNew(type || 'quote')}><Plus size={17} />ایجاد سند</button> : undefined} />}
      <div className="table-footer"><span>{filtered.length ? `نمایش ${fa(index * limit + 1)} تا ${fa(Math.min((index + 1) * limit, filtered.length))} از ${fa(filtered.length)} سند` : 'هیچ سندی برای نمایش نیست'}</span><div><button className="pagination-button" aria-label="صفحهٔ قبلی" onClick={() => setIndex(Math.max(0, index - 1))} disabled={!index}><ChevronRight size={17} /></button><span>{fa(index + 1)} <i>/</i> {fa(pages)}</span><button className="pagination-button" aria-label="صفحهٔ بعدی" onClick={() => setIndex(Math.min(pages - 1, index + 1))} disabled={index + 1 >= pages}><ChevronLeft size={17} /></button></div></div>
    </section><section className="panel preview-panel"><div className="panel-heading"><div><h2>پیش‌نمایش سند <span className="subtle">A5</span></h2><p>آمادهٔ چاپ سیاه‌وسفید</p></div><button className="icon-button" aria-label="نمایش کامل سند" title="نمایش کامل" disabled={!selected} onClick={() => selected && onPreview(selected)}><Maximize2 size={19} /></button></div>{selected ? <><div className="preview-body"><PaperPreview doc={selected} settings={data.settings} /></div><div className="preview-actions"><button className="button primary" onClick={() => onPrint(selected)}><Printer size={19} />چاپ / PDF</button>{can(data, 'sales') && (selected.status !== 'cancelled' || can(data, 'cancelInvoice')) && <button className="button secondary" onClick={() => onEdit(selected)} aria-label="ویرایش سند انتخاب‌شده" title="ویرایش سند"><Pencil size={18} /></button>}</div></> : <Empty title="سندی انتخاب نشده" description="برای پیش‌نمایش، یک سند ایجاد یا انتخاب کنید." />}</section></div>
    {dashboard && <div className="insight-banner"><div className="insight-icon"><LuxuryIcon kind="supplier-quotes" size={33} /></div><div><h3>یک قیمت بهتر، یک تصمیم بهتر.</h3><p>قیمت تأمین‌کنندگان را مقایسه کنید و بهترین پیشنهاد را انتخاب کنید.</p></div><button className="button secondary" onClick={() => onNavigate('supplier-quotes')}>مقایسهٔ قیمت‌ها <ArrowUpLeft size={19} /></button><div className="insight-decoration"><ChartNoAxesCombined size={90} strokeWidth={.6} /></div></div>}
    <div className="page-footer"><span><i className="dot green" />ذخیره‌سازی محلی و آفلاین فعال است</span><span>طراحی‌شده برای کسب‌وکار شما <span className="footer-star">✦</span></span></div>
  </>;
}

export function DashboardShortcuts({ onNew, onNavigate }: { onNew: () => void; onNavigate: (page: Page) => void }) {
  return <div className="shortcut-row"><button onClick={onNew}><FileCheck2 size={20} />صدور سند <ArrowDownLeft size={17} /></button><button onClick={() => onNavigate('supplier-quotes')}><Filter size={20} />استعلام قیمت <ArrowDownLeft size={17} /></button></div>;
}
