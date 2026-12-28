import type { Data } from '../types';
import { isoDate } from './format';
import { matchesCustomer } from './customers';
import { openingRemaining, remainingAmount } from './finance';

export function daysBetween(date: string, today: string) { return Math.max(0, Math.floor((new Date(`${today}T12:00:00Z`).getTime() - new Date(`${date}T12:00:00Z`).getTime()) / 86400000)); }
export function oldCustomerDebts(data: Data, days = 30, today = isoDate()) {
  return data.customers.map((customer) => { const invoices = data.documents.filter((doc) => doc.type === 'invoice' && doc.status !== 'cancelled' && matchesCustomer(data, customer.id, doc) && remainingAmount(data, doc) > 0).map((doc) => ({ doc, amount: remainingAmount(data, doc), due: doc.dueDate || doc.date, explicit: !!doc.dueDate })); const opening = openingRemaining(data, customer.id); const aged = invoices.filter((entry) => entry.due && daysBetween(entry.due, today) >= days); const openingAged = opening > 0 && customer.openingDate && daysBetween(customer.openingDate, today) >= days; const dates = [...invoices.map((entry) => entry.due), ...(opening > 0 && customer.openingDate ? [customer.openingDate] : [])].filter(Boolean).sort(); const oldest = dates[0] || ''; const balance = opening + invoices.reduce((sum, entry) => sum + entry.amount, 0); const old = aged.reduce((sum, entry) => sum + entry.amount, 0) + (openingAged ? opening : 0); return { customer, balance, old, oldest, age: oldest ? daysBetween(oldest, today) : 0, invoices: aged.length + (openingAged ? 1 : 0), explicit: invoices.some((entry) => entry.explicit) || !!customer.openingDate, unknown: opening > 0 && !customer.openingDate }; }).filter((entry) => entry.old > 0 || entry.unknown).sort((a, b) => b.age - a.age || b.old - a.old);
}
