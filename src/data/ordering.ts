import { brand } from '../config/brand';
import type { Food } from './menu';

export type Booking = { date:string; hour:number; method:'delivery'|'pickup'; pin:string };
export const slots = [
  '8:00 AM – 9:00 AM','9:00 AM – 10:00 AM','10:00 AM – 11:00 AM',
  '11:00 AM – 12:00 PM','12:00 PM – 1:00 PM','1:00 PM – 2:00 PM',
].map((label,index)=>({hour:8+index,label}));
export const demoFullSlots: Record<number, number[]> = { 6:[11], 0:[12] };
const localClock = new Intl.DateTimeFormat('en-CA',{timeZone:brand.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function localNow(now: Date) {
  const parts = Object.fromEntries(localClock.formatToParts(now).map(p=>[p.type,p.value]));
  return { date:parts.year+'-'+parts.month+'-'+parts.day, hour:Number(parts.hour) };
}
const weekday = (date: string) => new Date(date+'T00:00:00Z').getUTCDay();
export function slotState(date: string,hour: number,now = new Date()) {
  const local = localNow(now);
  if (!slots.some(slot=>slot.hour===hour) || ![0,6].includes(weekday(date)) || date<local.date || (date===local.date && hour<=local.hour)) return 'Expired';
  return demoFullSlots[weekday(date)]?.includes(hour) ? 'Fully booked' : 'Available';
}
export function weekendDates(now = new Date()) {
  const today = new Date(localNow(now).date+'T00:00:00Z');
  const dates:string[]=[];
  for (let offset=0;offset<=8 && dates.length<2;offset++) {
    const date = new Date(today.getTime()+offset*86400000).toISOString().slice(0,10);
    if (slots.some(slot=>slotState(date,slot.hour,now)==='Available')) dates.push(date);
  }
  return dates;
}
export const prettyDate = (date:string) => new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}).format(new Date(date+'T00:00:00Z'));
export const slotLabel = (hour:number) => slots.find(slot=>slot.hour===hour)?.label ?? '';
export const supportsDelivery = (pin:string) => brand.deliveryPins.includes(pin.trim());
export const bookingValid = (booking:Booking|null,now = new Date()) => !!booking
  && weekendDates(now).includes(booking.date) && slotState(booking.date,booking.hour,now)==='Available'
  && (booking.method==='pickup' || supportsDelivery(booking.pin));
export type Line = {key:string; itemId:string; optionIds:string[]; spice:string; notes:string; quantity:number};
export const spiceLevels = ['Mild','Medium','Hot'];
export function makeLine(food: Food, optionIds: string[], spice: string, notes: string, quantity: number): Line {
  const options = food.options.filter(option=>optionIds.includes(option.id)).map(option=>option.id);
  const level = food.spice && spiceLevels.includes(spice) ? spice : '';
  return {key:JSON.stringify([food.id,options,level,notes.trim()]),itemId:food.id,optionIds:options,spice:level,notes:notes.trim(),quantity};
}
export function addLine(lines:Line[],line:Line) {
  return lines.some(current=>current.key===line.key)
    ? lines.map(current=>current.key===line.key ? {...current,quantity:Math.min(99,current.quantity+line.quantity)} : current)
    : [...lines,line];
}
export const unitPrice = (food:Food,line:Line) => food.price + food.options.filter(option=>line.optionIds.includes(option.id)).reduce((sum,option)=>sum+option.price,0);
export const coupons: Record<string,number> = { WEEKEND10:10, BRUNCH15:15 };
export function totals(lines:Line[],foods:Food[],method:Booking['method'],coupon:string) {
  const subtotal = lines.reduce((sum,line)=>{
    const food = foods.find(item=>item.id===line.itemId && item.available);
    return sum+(food ? unitPrice(food,line)*line.quantity : 0);
  },0);
  const discount = brand.flags.coupons && Object.hasOwn(coupons,coupon) ? Math.round(subtotal*coupons[coupon]/100) : 0;
  const delivery = subtotal>0 && method==='delivery' ? brand.deliveryCharge : 0;
  return {subtotal, discount, delivery, total:subtotal-discount+delivery};
}

export type DemoOrder = {id:string; name:string; lines:Line[]; booking:Booking; pricing:ReturnType<typeof totals>};
