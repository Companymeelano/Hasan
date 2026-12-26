import type { AuditEntry, Data } from '../types';
import { uid } from './format';

export function addAudit(data: Data, action: string, entity: string, detail: string): Data {
  const entry: AuditEntry = { id: uid(), date: new Date().toISOString(), action, entity, detail };
  return { ...data, audit: [entry, ...data.audit].slice(0, 500) };
}
