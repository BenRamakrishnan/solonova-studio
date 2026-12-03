export const offers = [
  { name: 'Launch landing page', price: 14999, days: 2 },
  { name: 'Multi-page brand site', price: 28500, days: 5 },
  { name: 'SaaS MVP / web app', price: 54000, days: 7 },
  { name: 'D2C online store', price: 38000, days: 6 }
];
export const extras = [
  { name: 'Custom motion & interactions', price: 4500 },
  { name: 'Calculator or scoring tool', price: 3500 },
  { name: 'Razorpay & UPI checkout', price: 5000 },
  { name: 'Priority delivery', price: 4000, priority: true }
];
export const formatPrice = amount => new Intl.NumberFormat('en-IN').format(amount);
