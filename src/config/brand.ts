export const brand = {
  name: 'The Weekend Brunch', tagline: 'Weekends never tasted better.',
  logo: '/favicon.svg', days: 'Saturday & Sunday', hours: '8:00 AM – 2:00 PM',
  currency: 'INR', locale: 'en-IN', timezone: 'Asia/Kolkata',
  contactNumber: '9811603711', email: '', whatsapp: '', instagram: '',
  minimumOrder: 149, deliveryCharge: 39, deliveryPins: ['110001','110019','110024','122001','201301'],
  flags: { whatsapp: true, coupons: true },
  palette: { ivory:'#FFFAF1', cream:'#F7E8D3', peach:'#EBC9B1', gold:'#E6BC79', sage:'#A8B59C', coffee:'#61472F', dark:'#3D3025', muted:'#96704E', white:'#FFFFFF' },
};
export const money = (value: number) => new Intl.NumberFormat(brand.locale,{style:'currency',currency:brand.currency,maximumFractionDigits:0}).format(value);
