import type { Data, Document, InventoryBatch, StockMovement } from '../types';
import { isoDate, uid } from './format';

export function stockForProduct(data: Data, productId: string) { return data.inventory.filter((batch) => batch.productId === productId).reduce((sum, batch) => sum + batch.quantity, 0); }
export function inventoryAlerts(data: Data, days = 30) { const limit = new Date(); limit.setDate(limit.getDate() + days); const limitIso = isoDate(limit); const low = data.products.filter((product) => (product.minStock || 0) > 0 && stockForProduct(data, product.id) < (product.minStock || 0)); const expiring = data.inventory.filter((batch) => batch.quantity > 0 && batch.expiryDate && batch.expiryDate <= limitIso); return { low, expiring }; }
export function reverseDocumentStock(data: Data, doc: Document) { const movements = data.stockMovements.filter((movement) => movement.referenceId === doc.id && movement.type === 'out'); if (!movements.length) return data; const inventory = data.inventory.map((batch) => ({ ...batch })); for (const movement of movements) { const batch = inventory.find((entry) => entry.id === movement.batchId); if (batch) batch.quantity += Math.abs(movement.quantity); } return { ...data, inventory, stockMovements: data.stockMovements.filter((movement) => movement.referenceId !== doc.id || movement.type !== 'out') }; }

export function reconcileDocumentStock(data: Data, doc: Document, previous?: Document): { data: Data; doc: Document } {
  let next = previous?.stockApplied ? reverseDocumentStock(data, previous) : data;
  if (doc.type !== 'invoice' || doc.status === 'cancelled') return { data: next, doc: { ...doc, stockApplied: false } };
  if (previous && !previous.stockApplied && previous.items.some((item) => item.productId) && !data.stockMovements.some((movement) => movement.referenceId === previous.id && movement.type === 'out')) return { data: next, doc: { ...doc, stockApplied: false } };
  const inventory = next.inventory.map((batch) => ({ ...batch })); const movements: StockMovement[] = []; const required = new Map<string, number>();
  for (const item of doc.items) { if (item.productId) required.set(item.productId, (required.get(item.productId) || 0) + item.quantity); }
  for (const [productId, quantity] of required) {
    const allBatches = inventory.filter((batch) => batch.productId === productId); const batches = allBatches.filter((batch) => !batch.expiryDate || batch.expiryDate >= isoDate()).sort((a, b) => (a.expiryDate || '9999-12-31').localeCompare(b.expiryDate || '9999-12-31') || (a.createdAt || '').localeCompare(b.createdAt || ''));
    const item = doc.items.find((entry) => entry.productId === productId)!;
    if (!allBatches.length) { if (!previous) throw new Error(`ابتدا موجودی «${item.name}» را در انبار ثبت کنید.`); continue; }
    if (!batches.length) throw new Error(`موجودی «${item.name}» منقضی شده است.`);
    let remaining = quantity; const available = batches.reduce((sum, batch) => sum + batch.quantity, 0);
    if (available < remaining) throw new Error(`موجودی «${item.name}» کافی نیست؛ موجودی فعلی ${available} ${item.unit} است.`);
    for (const batch of batches) { const used = Math.min(batch.quantity, remaining); if (used <= 0) continue; batch.quantity -= used; remaining -= used; movements.push({ id: uid(), productId, batchId: batch.id, quantity: -used, date: isoDate(), type: 'out', referenceId: doc.id, referenceNumber: doc.number, notes: `فاکتور ${doc.number || 'جدید'}` }); if (!remaining) break; }
  }
  next = { ...next, inventory, stockMovements: [...next.stockMovements, ...movements] }; return { data: next, doc: { ...doc, stockApplied: movements.length > 0 } };
}

export function addInventoryBatch(data: Data, batch: InventoryBatch) { if (!data.products.some((product) => product.id === batch.productId)) throw new Error('ابتدا کالا را در فهرست محصولات ثبت کنید.'); if (batch.quantity <= 0) throw new Error('تعداد موجودی باید مثبت باشد.'); return { ...data, inventory: [batch, ...data.inventory], stockMovements: [{ id: uid(), productId: batch.productId, batchId: batch.id, quantity: batch.quantity, date: isoDate(), type: 'in' as const, notes: `ورود موجودی ${batch.batch || ''}` }, ...data.stockMovements] }; }
export function adjustInventoryBatch(data: Data, batchId: string, quantity: number, notes: string) { const batch = data.inventory.find((entry) => entry.id === batchId); if (!batch) throw new Error('بچ موجودی پیدا نشد.'); if (quantity < 0 || !Number.isFinite(quantity)) throw new Error('موجودی جدید معتبر نیست.'); const delta = quantity - batch.quantity; return { ...data, inventory: data.inventory.map((entry) => entry.id === batchId ? { ...entry, quantity } : entry), stockMovements: [{ id: uid(), productId: batch.productId, batchId, quantity: delta, date: isoDate(), type: 'adjust' as const, notes }, ...data.stockMovements] }; }
