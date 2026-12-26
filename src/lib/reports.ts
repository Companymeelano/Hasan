import type { Data } from '../types';
import { totals } from './calculations';

export function profitReport(data: Data) {
  const invoices = data.documents.filter((doc) => doc.type === 'invoice' && doc.status !== 'cancelled');
  const products = new Map<string, { name: string; brand: string; quantity: number; sales: number; cost: number; profit: number }>();
  const customers = new Map<string, { name: string; sales: number; cost: number; profit: number }>();
  let sales = 0; let cost = 0; let missing = 0;
  for (const doc of invoices) {
    const subtotal = totals(doc).subtotal; const discount = totals(doc).discount; const factor = subtotal ? (subtotal - discount) / subtotal : 1;
    for (const item of doc.items) {
      const purchase = item.costPrice ?? data.products.find((product) => product.id === item.productId)?.costPrice;
      if (purchase === undefined) missing++;
      const sale = Math.round(item.quantity * item.price * factor); const paid = (purchase || 0) * item.quantity; const profit = sale - paid;
      sales += sale; cost += paid;
      const key = item.productId || `${item.name}|${item.brand}`; const product = products.get(key) || { name: item.name, brand: item.brand, quantity: 0, sales: 0, cost: 0, profit: 0 };
      product.quantity += item.quantity; product.sales += sale; product.cost += paid; product.profit += profit; products.set(key, product);
      const customerKey = doc.customerId || doc.customerName; const customer = customers.get(customerKey) || { name: doc.customerName, sales: 0, cost: 0, profit: 0 };
      customer.sales += sale; customer.cost += paid; customer.profit += profit; customers.set(customerKey, customer);
    }
  }
  return { sales, cost, profit: sales - cost, missing, products: Array.from(products.values()).sort((a, b) => b.sales - a.sales), customers: Array.from(customers.values()).sort((a, b) => b.sales - a.sales) };
}
