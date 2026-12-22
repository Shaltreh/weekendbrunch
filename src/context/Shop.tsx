import { createContext,useContext,useEffect,useRef,useState,type ReactNode } from 'react';
import { menu,type Food } from '../data/menu';
import { addLine,makeLine,type Booking,type DemoOrder,type Line } from '../data/ordering';
const storageKey = 'weekend-brunch-cart-v1';
function restore(): Line[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.reduce<Line[]>((lines,entry)=>{
      const food=menu.find(item=>item.available && item.id===entry?.itemId);
      if (!food || !Array.isArray(entry.optionIds) || !Number.isInteger(entry.quantity) || entry.quantity<1) return lines;
      return addLine(lines,makeLine(food,entry.optionIds,entry.spice,typeof entry.notes==='string' ? entry.notes.slice(0,180):'',Math.min(99,entry.quantity)));
    },[]);
  } catch { return []; }
}
function useShopState() {
  const [lines,setLines]=useState(restore);
  const [booking,setBooking]=useState<Booking|null>(null);
  const [order,setOrder]=useState<DemoOrder|null>(null);
  const [coupon,setCoupon]=useState('');
  const [drawer,setDrawer]=useState(false);
  const [product,setProduct]=useState<Food|null>(null);
  const [toast,setToast]=useState('');
  const timer=useRef<number>(undefined);
  useEffect(()=>{try {localStorage.setItem(storageKey,JSON.stringify(lines));} catch { /* storage may be disabled */ }},[lines]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  function notify(message:string) {
    window.clearTimeout(timer.current);
    setToast(message);
    timer.current=window.setTimeout(()=>setToast(''),3600);
  }
  function add(line:Line) {
    setLines(current=>addLine(current,line));
    notify('Your weekend just got more delicious!');
  }
  function quantity(key:string,value:number) {
    setLines(current=>current.flatMap(line=>line.key===key ? (value>0 ? [{...line,quantity:Math.min(99,value)}]:[]) : [line]));
  }
  function clear() { setLines([]);setCoupon(''); }
  return {lines,order,setOrder,booking,setBooking,coupon,setCoupon,drawer,setDrawer,product,setProduct,toast,notify,add,quantity,clear,count:lines.reduce((sum,line)=>sum+line.quantity,0)};
}
const ShopContext=createContext<ReturnType<typeof useShopState>|null>(null);
export function ShopProvider({children}:{children:ReactNode}) {
  const shop=useShopState();
  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}
export function useShop() {
  const shop=useContext(ShopContext);
  if (!shop) throw new Error('ShopProvider is required');
  return shop;
}
