import type { ReactNode } from 'react';
import type { Status } from '../types';
import { statuses } from '../lib/calculations';
import { LuxuryIcon } from './LuxuryIcon';

export function StatusBadge({ status }: { status: Status }) {
  const value = statuses[status];
  return <span className={`status-badge ${value.tone}`}><i />{value.label}</span>;
}

export function Empty({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="empty"><div><LuxuryIcon kind="products" size={41} /></div><h3>{title}</h3>{description && <p>{description}</p>}{action}</div>;
}

export function PageHeading({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description: string; children?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow"><span />{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{children}</div></div>;
}

export function DocumentIcon({ invoice = false }: { invoice?: boolean }) { return <span className={`document-icon ${invoice ? 'invoice' : ''}`}><LuxuryIcon kind={invoice ? 'invoices' : 'quotes'} size={24} /></span>; }
