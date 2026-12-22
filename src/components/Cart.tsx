import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight,ShoppingBag,Trash2 } from 'lucide-react';
import { brand,money } from '../config/brand';
import { menu } from '../data/menu';
import { bookingValid,coupons,totals,unitPrice,type Line } from '../data/ordering';
import { useShop } from '../context/Shop';
import { Dialog,EmptyState,ImageWithFallback,QuantitySelector } from './common';
export function LineDetails({line}:{line:Line}) {
  const item=menu.find(food=>food.id===line.itemId);
  const options=item?.options.filter(option=>line.optionIds.includes(option.id)).map(option=>option.label)??[];
  const details=[...options,line.spice&&line.spice+' spice'].filter(Boolean).join(' · ');
  return <>{details&&<small>{details}</small>}{line.notes&&<small>Kitchen note · {line.notes}</small>}</>;
}
export function OrderSummary({lines,pricing}:{lines?:Line[];pricing:ReturnType<typeof totals>}) {
  return <div className="order-summary">{lines&&<ul className="summary-lines">{lines.map(line=>{
    const item=menu.find(food=>food.id===line.itemId);
    return item&&<li key={line.key}><div>{line.quantity} × {item.name}<LineDetails line={line}/></div><strong>{money(unitPrice(item,line)*line.quantity)}</strong></li>;
  })}</ul>}<dl><div><dt>Subtotal</dt><dd>{money(pricing.subtotal)}</dd></div><div><dt>Delivery</dt><dd>{pricing.delivery?money(pricing.delivery):'Free'}</dd></div><div><dt>Discount</dt><dd>−{money(pricing.discount)}</dd></div><div className="summary-total"><dt>Total</dt><dd>{money(pricing.total)}</dd></div></dl></div>;
}
export function CartDrawer() {
  const shop=useShop();
  const [input,setInput]=useState(shop.coupon);
  const [message,setMessage]=useState('');
  const pricing=totals(shop.lines,menu,shop.booking?.method??'delivery',shop.coupon);
  const close=()=>shop.setDrawer(false);
  function apply() {
    const code=input.trim().toUpperCase();
    if(!Object.hasOwn(coupons,code)) {setMessage('Try WEEKEND10 or BRUNCH15.');return;}
    shop.setCoupon(code);setMessage(code+' applied.');
  }
  return <Dialog title="Your brunch cart" onClose={close} variant="drawer"><div className="drawer-head"><ShoppingBag size={22}/><h2>Your brunch cart</h2></div>
  {shop.lines.length===0?<EmptyState title="A fresh start" description="Make room for something delicious."><Link to="/menu" className="button primary" onClick={close}>Explore Menu <ArrowRight size={17}/></Link></EmptyState>:<>
    <ul className="cart-items">{shop.lines.map(line=>{
      const item=menu.find(food=>food.id===line.itemId);
      return item&&<li className="cart-item" key={line.key}><ImageWithFallback src={item.image} alt=""/><div><strong>{item.name}</strong><LineDetails line={line}/><span>{money(unitPrice(item,line)*line.quantity)}</span><QuantitySelector value={line.quantity} onChange={value=>shop.quantity(line.key,value)} label={item.name}/></div><button className="icon-button" aria-label={'Remove '+item.name} onClick={()=>shop.quantity(line.key,0)}><Trash2 size={17}/></button></li>;
    })}</ul>
    <div className="drawer-summary">{brand.flags.coupons&&<form className="coupon" onSubmit={event=>{event.preventDefault();apply();}}><label className="field">Demo coupon<input value={input} onChange={event=>setInput(event.target.value)} placeholder="WEEKEND10"/></label><button type="submit" className="button secondary compact">Apply</button>{shop.coupon&&<button type="button" className="text-link" onClick={()=>{shop.setCoupon('');setInput('');setMessage('Coupon removed.');}}>Remove</button>}<small role="status">{message}</small></form>}
    <OrderSummary pricing={pricing}/>{pricing.subtotal<brand.minimumOrder&&<p className="fine-print">Minimum order subtotal · {money(brand.minimumOrder)}</p>}
    {pricing.subtotal>=brand.minimumOrder&&<Link className="button primary full" to={bookingValid(shop.booking)?'/checkout':'/booking?next=checkout'} onClick={close}>Proceed to Checkout <ArrowRight size={17}/></Link>}
    <div className="drawer-links"><Link to="/menu" className="text-link" onClick={close}>Continue shopping</Link><button className="text-link" onClick={()=>{shop.clear();setInput('');setMessage('');}}>Clear cart</button></div></div>
  </>}</Dialog>;
}
