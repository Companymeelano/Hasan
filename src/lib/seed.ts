import type { Data, Document, DocumentItem, Product, Status } from '../types';
import { daysAgo, isoDate, jalali } from './format';
import { documentNumber, totals } from './calculations';
import { DEFAULT_APPEARANCE } from './appearance';

const products: Product[] = [
  { id: 'p1', name: 'رب گوجه‌فرنگی', brand: 'چین‌چین', category: 'کنسرو و رب', unit: 'کارتن', packaging: '۱۲ × ۸۰۰ گرم', price: 1080000, costPrice: 880000, minStock: 20, baseUnit: 'kg', unitSize: 9.6 },
  { id: 'p2', name: 'عسل طبیعی', brand: 'آل ناصر', category: 'عسل', unit: 'کارتن', packaging: '۱۲ × ۹۰۰ گرم', price: 2850000, costPrice: 2350000, minStock: 10, baseUnit: 'kg', unitSize: 10.8 },
  { id: 'p3', name: 'عدس سبز', brand: 'گلستان', category: 'حبوبات', unit: 'کیسه', packaging: '۱۰ کیلویی', price: 1240000, costPrice: 1080000, minStock: 10, baseUnit: 'kg', unitSize: 10 },
  { id: 'p4', name: 'عدس سبز', brand: 'سبزفام', category: 'حبوبات', unit: 'کیسه', packaging: '۱۰ کیلویی', price: 1190000, costPrice: 1030000, minStock: 10, baseUnit: 'kg', unitSize: 10 },
  { id: 'p5', name: 'برنج هاشمی ممتاز', brand: 'آل ناصر', category: 'برنج', unit: 'کیسه', packaging: '۱۰ کیلویی', price: 4680000, costPrice: 4050000, minStock: 15, baseUnit: 'kg', unitSize: 10 },
  { id: 'p6', name: 'روغن آفتابگردان', brand: 'لادن', category: 'روغن', unit: 'کارتن', packaging: '۶ × ۱.۵ لیتری', price: 1740000, costPrice: 1480000, minStock: 12, baseUnit: 'liter', unitSize: 9 },
  { id: 'p7', name: 'لوبیا چیتی', brand: 'گلستان', category: 'حبوبات', unit: 'کیسه', packaging: '۱۰ کیلویی', price: 1580000, costPrice: 1320000, minStock: 10, baseUnit: 'kg', unitSize: 10 },
  { id: 'p8', name: 'نخود', brand: 'سبزفام', category: 'حبوبات', unit: 'کیسه', packaging: '۱۰ کیلویی', price: 1370000, costPrice: 1140000, minStock: 10, baseUnit: 'kg', unitSize: 10 },
];

const customers = [
  { id: 'c1', name: 'شرکت خدمات غذایی سپهر', contact: 'آقای احمدی', phone: '۰۶۱۳۳۳۳۲۱۰۰', address: 'اهواز، کیانپارس، خیابان ۲', nationalId: '' },
  { id: 'c2', name: 'فروشگاه زنجیره‌ای آوا', contact: 'خانم رضایی', phone: '۰۶۱۳۳۳۳۲۱۰۱', address: 'اهواز، امانیه، خیابان ۴', nationalId: '' },
  { id: 'c3', name: 'شرکت پخش و توزیع کارون', contact: 'آقای حسینی', phone: '۰۶۱۳۳۳۳۲۱۰۲', address: 'اهواز، خیابان فردوسی', nationalId: '' },
  { id: 'c4', name: 'رستوران و تالار نخل', contact: 'آقای محمدی', phone: '۰۶۱۳۳۳۳۲۱۰۳', address: 'اهواز، بلوار ساحلی', nationalId: '' },
  { id: 'c5', name: 'سازمان خدمات رفاهی توسعه', contact: 'خانم کریمی', phone: '۰۶۱۳۳۳۳۲۱۰۴', address: 'اهواز، گلستان', nationalId: '' },
];

function makeItem(product: Product, quantity: number): DocumentItem { return { id: `${product.id}-${quantity}`, productId: product.id, name: product.name, brand: product.brand, unit: product.unit, quantity, price: product.price, costPrice: product.costPrice || 0 }; }

function makeDocument(index: number, type: 'quote' | 'invoice', customerIndex: number, status: Status, items: DocumentItem[], age: number, discount = 0): Document {
  const customer = customers[customerIndex]; const actualAge = Math.min(age, Math.max(0, Number(jalali().split('/')[2]) - 1));
  return { id: `d${index}`, type, number: documentNumber(type, 1405, index), date: daysAgo(actualAge), customerId: customer.id, customerName: customer.name, customerPhone: customer.phone, customerAddress: customer.address, customerNationalId: '', customerEconomicCode: '', paymentTerms: '', deliveryTerms: '', dueDate: type === 'invoice' ? daysAgo(status === 'overdue' ? 1 : -7) : '', stockApplied: false, items, discount, tax: 0, status, notes: 'تحویل کالا در محل مشتری؛ لطفاً پیش از حمل با واحد فروش هماهنگ فرمایید.', validUntil: daysAgo(-7), createdAt: `${daysAgo(actualAge)}T10:00:00.000Z` };
}

export function seedData(): Data {
  const now = new Date(); const jYear = new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric' }).format(now).split(' ')[0]; const year = Number(jYear) || 1405;
  const docs = [
    makeDocument(12, 'quote', 0, 'sent', [makeItem(products[0], 10), makeItem(products[2], 5), makeItem(products[5], 4)], 0),
    makeDocument(11, 'invoice', 1, 'paid', [makeItem(products[4], 12), makeItem(products[1], 4)], 0),
    makeDocument(10, 'quote', 2, 'draft', [makeItem(products[6], 8), makeItem(products[7], 6)], 1),
    makeDocument(9, 'invoice', 3, 'unpaid', [makeItem(products[0], 15), makeItem(products[5], 8), makeItem(products[1], 3)], 1),
    makeDocument(8, 'quote', 4, 'approved', [makeItem(products[4], 20), makeItem(products[2], 10)], 2),
    makeDocument(7, 'invoice', 0, 'paid', [makeItem(products[0], 20), makeItem(products[6], 10)], 2),
    makeDocument(6, 'quote', 1, 'sent', [makeItem(products[3], 6), makeItem(products[7], 8)], 3),
    makeDocument(5, 'invoice', 2, 'overdue', [makeItem(products[1], 8), makeItem(products[5], 10)], 3),
    makeDocument(4, 'quote', 3, 'draft', [makeItem(products[4], 6)], 4),
    makeDocument(3, 'invoice', 4, 'paid', [makeItem(products[0], 25), makeItem(products[2], 15)], 4),
    makeDocument(2, 'quote', 0, 'sent', [makeItem(products[5], 12), makeItem(products[1], 5)], 4),
    makeDocument(1, 'invoice', 1, 'paid', [makeItem(products[4], 10), makeItem(products[7], 4)], 4),
  ].map((doc) => ({ ...doc, number: documentNumber(doc.type, year, Number(doc.number.split('-').pop())) }));
  const quantities = [120, 35, 8, 45, 60, 18, 25, 30];
  const inventory = products.map((product, index) => ({ id: `b${index + 1}`, productId: product.id, productName: product.name, brand: product.brand, quantity: quantities[index], batch: `AN-${1405}-${String(index + 1).padStart(3, '0')}`, expiryDate: index === 5 ? daysAgo(-20) : index === 1 ? daysAgo(-45) : daysAgo(-180), location: 'انبار اصلی', createdAt: `${isoDate()}T08:00:00.000Z` }));
  const payments = docs.filter((doc) => doc.type === 'invoice' && doc.status === 'paid').map((doc) => ({ id: `pay-${doc.id}`, documentId: doc.id, customerId: doc.customerId, customerName: doc.customerName, amount: totals(doc).total, date: doc.date, method: 'transfer' as const, status: 'received' as const, notes: 'دادهٔ نمونه' }));
  return {
    version: 4, demo: true, documents: docs, customers, products, inventory, stockMovements: [], payments, audit: [], returns: [], purchases: [], orders: [], suppliers: [], supplierPayments: [], stockCounts: [], routeExpenses: [], routeSettlements: [], users: [{ id: 'manager', name: 'حسن آل ناصر', role: 'manager', active: true }], currentUserId: 'manager',
    supplierQuotes: [
      { id: 'q1', productName: 'عدس سبز', brand: 'گلستان', supplier: 'پخش بهین', price: 1240000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: isoDate(), notes: 'موجود؛ تحویل در انبار', phone: '', shippingCost: 0, minimumOrder: 1, baseUnit: 'kg', unitSize: 10 },
      { id: 'q2', productName: 'عدس سبز', brand: 'سبزفام', supplier: 'پخش کارون', price: 1190000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: isoDate(), notes: 'حداقل سفارش ۵ کیسه', phone: '', shippingCost: 100000, minimumOrder: 5, baseUnit: 'kg', unitSize: 10 },
      { id: 'q3', productName: 'عدس سبز', brand: 'گلستان', supplier: 'توزیع آریا', price: 1275000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: daysAgo(1), notes: 'ارسال رایگان در اهواز', phone: '', shippingCost: 0, minimumOrder: 1, baseUnit: 'kg', unitSize: 10 },
      { id: 'q4', productName: 'عدس سبز', brand: 'سبزفام', supplier: 'پخش بهین', price: 1210000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: daysAgo(1), notes: 'قیمت نقدی', phone: '', shippingCost: 0, minimumOrder: 1, baseUnit: 'kg', unitSize: 10 },
      { id: 'q5', productName: 'رب گوجه‌فرنگی', brand: 'چین‌چین', supplier: 'پخش بهین', price: 1080000, unit: 'کارتن', packaging: '۱۲ × ۸۰۰ گرم', date: isoDate(), notes: 'موجود', phone: '', shippingCost: 0, minimumOrder: 1, baseUnit: 'kg', unitSize: 9.6 },
      { id: 'q6', productName: 'رب گوجه‌فرنگی', brand: 'چین‌چین', supplier: 'پخش کارون', price: 1050000, unit: 'کارتن', packaging: '۱۲ × ۸۰۰ گرم', date: daysAgo(2), notes: 'حداقل سفارش ۱۰ کارتن', phone: '', shippingCost: 150000, minimumOrder: 10, baseUnit: 'kg', unitSize: 9.6 },
      { id: 'q7', productName: 'روغن آفتابگردان', brand: 'لادن', supplier: 'توزیع آریا', price: 1740000, unit: 'کارتن', packaging: '۶ × ۱.۵ لیتری', date: daysAgo(1), notes: '', phone: '', baseUnit: 'liter', unitSize: 9 },
      { id: 'q8', productName: 'روغن آفتابگردان', brand: 'لادن', supplier: 'پخش کارون', price: 1710000, unit: 'کارتن', packaging: '۶ × ۱.۵ لیتری', date: daysAgo(3), notes: '', phone: '', baseUnit: 'liter', unitSize: 9 },
      { id: 'q9', productName: 'عدس سبز', brand: 'گلستان', supplier: 'پخش بهین', price: 1200000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: daysAgo(7), notes: 'قیمت هفتهٔ قبل', phone: '', baseUnit: 'kg', unitSize: 10 },
      { id: 'q10', productName: 'عدس سبز', brand: 'سبزفام', supplier: 'پخش کارون', price: 1160000, unit: 'کیسه', packaging: '۱۰ کیلویی', date: daysAgo(7), notes: 'قیمت هفتهٔ قبل', phone: '', baseUnit: 'kg', unitSize: 10 },
    ],
    settings: { name: 'پخش مواد غذایی آل ناصر', manager: 'حسن آل ناصر', phone: '09161117699', address: 'اهواز، بنکدارن خیابان فردوسی فاز دوم', economicCode: '', nationalId: '', registration: '', defaultTax: 0, terms: 'اعتبار پیش‌فاکتور ۷ روز است. قیمت‌ها به تومان و شامل هزینه‌های اعلام‌شده می‌باشد.', autoBackup: true, backupRetention: 7, appearance: { ...DEFAULT_APPEARANCE } },
    counters: { quote: 12, invoice: 11 },
  };
}

export function emptyData(): Data { const data = seedData(); return { ...data, version: 4, demo: false, documents: [], customers: [], products: [], supplierQuotes: [], inventory: [], stockMovements: [], payments: [], audit: [], returns: [], purchases: [], orders: [], suppliers: [], supplierPayments: [], stockCounts: [], routeExpenses: [], routeSettlements: [], counters: { quote: 0, invoice: 0 } }; }
