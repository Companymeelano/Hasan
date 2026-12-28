import type { AuditEntry, Data, User } from '../types';
import { uid } from './format';

export function addAudit(data: Data, action: string, entity: string, detail: string, actor?: User): Data {
  const user = actor || data.users?.find((entry) => entry.id === data.currentUserId && entry.active);
  const entry: AuditEntry = { id: uid(), date: new Date().toISOString(), action, entity, detail, actorId: user?.id, actorName: user?.name, actorRole: user?.role };
  return { ...data, audit: [entry, ...data.audit].slice(0, 500) };
}
