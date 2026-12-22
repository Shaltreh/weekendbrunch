import { describe,expect,it } from 'vitest';
import { filterMenu,menu,type Filters } from './menu';
import { addLine,bookingValid,makeLine,slotState,supportsDelivery,totals,unitPrice,weekendDates } from './ordering';
const waffle=menu.find(item=>item.id==='classic-belgian-waffle')!;
const pasta=menu.find(item=>item.id==='white-sauce-pasta')!;
const defaults:Filters={category:'all',query:'',vegetarian:false,popular:false,special:false,sort:''};
describe('menu',()=>{
  it('includes all 41 dishes and matches the combined homepage category',()=>{
    expect(menu).toHaveLength(41);
    expect(filterMenu(menu,{...defaults,category:'pizza-pasta'}).map(food=>food.category).sort()).toEqual([...Array(4).fill('pasta'),...Array(4).fill('pizza')]);
  });
  it('trims case-insensitive search and handles empty results',()=>{
    expect(filterMenu(menu,{...defaults,query:'  MASALA DOSA  '}).map(food=>food.name)).toEqual(['Masala Dosa']);
    expect(filterMenu(menu,{...defaults,query:'zzzzz'})).toEqual([]);
  });
  it('uses dietary, feature and availability attributes and sorts prices',()=>{
    const vegetarian=filterMenu(menu,{...defaults,vegetarian:true,category:'pancakes'});
    expect(vegetarian.map(food=>food.name)).toEqual(['Banana Pancakes']);
    expect(filterMenu(menu,{...defaults,popular:true}).every(food=>food.popular)).toBe(true);
    const specials=filterMenu(menu,{...defaults,special:true,sort:'high'});
    expect(specials.every(food=>food.special)).toBe(true);
    expect(specials.map(food=>food.price)).toEqual(specials.map(food=>food.price).sort((a,b)=>b-a));
    expect(filterMenu([{...waffle,available:false}],defaults)).toEqual([]);
  });
});
describe('cart and checkout totals',()=>{
  it('merges equivalent selections and keeps different notes or options separate',()=>{
    const first=makeLine(waffle,['fruit','maple','fruit','unknown'],'Hot','  Crisp ',2);
    const second=makeLine(waffle,['maple','fruit'],'','Crisp',1);
    const third=makeLine(waffle,['maple','fruit'],'','Extra crisp',1);
    expect(first.key).toBe(second.key);
    expect(first.spice).toBe('');
    expect(unitPrice(waffle,first)).toBe(259);
    expect(addLine(addLine([first],second),third).map(line=>line.quantity)).toEqual([3,1]);
    expect(makeLine(pasta,[],'Hot','',1).key).not.toBe(makeLine(pasta,[],'Mild','',1).key);
  });
  it('calculates quantities, add-ons, delivery, pickup and rounded discounts',()=>{
    const lines=[makeLine(waffle,['maple'],'','',2),makeLine(pasta,['cheese'],'Hot','',1)];
    expect(totals(lines,menu,'delivery','WEEKEND10')).toEqual({subtotal:712,delivery:39,discount:71,total:680});
    expect(totals(lines,menu,'pickup','BRUNCH15')).toEqual({subtotal:712,delivery:0,discount:107,total:605});
    expect(totals(lines,menu,'pickup','constructor').discount).toBe(0);
    expect(totals([],menu,'delivery','WEEKEND10')).toEqual({subtotal:0,delivery:0,discount:0,total:0});
  });
});
describe('weekend booking in India Standard Time',()=>{
  const saturdayMorning=new Date('2026-12-26T03:15:00Z');
  it('handles IST rollover, past start times, weekdays and fully booked slots',()=>{
    expect(weekendDates(saturdayMorning)).toEqual(['2026-12-26','2026-12-27']);
    expect(slotState('2026-12-26',8,saturdayMorning)).toBe('Expired');
    expect(slotState('2026-12-26',9,saturdayMorning)).toBe('Available');
    expect(slotState('2026-12-26',11,saturdayMorning)).toBe('Fully booked');
    expect(slotState('2026-12-25',9,saturdayMorning)).toBe('Expired');
    expect(slotState('2026-12-28',9,saturdayMorning)).toBe('Expired');
    expect(weekendDates(new Date('2026-12-27T19:00:00Z'))).toEqual(['2027-01-02','2027-01-03']);
  });
  it('requires a serviceable PIN for delivery and checks the bookable horizon',()=>{
    const booking={date:'2026-12-27',hour:9,method:'delivery' as const,pin:'110001'};
    expect(supportsDelivery('110001')).toBe(true);
    expect(bookingValid(booking,saturdayMorning)).toBe(true);
    expect(bookingValid({...booking,pin:'999999'},saturdayMorning)).toBe(false);
    expect(bookingValid({...booking,method:'pickup',pin:''},saturdayMorning)).toBe(true);
    expect(bookingValid({...booking,date:'2027-01-02'},saturdayMorning)).toBe(false);
  });
});
