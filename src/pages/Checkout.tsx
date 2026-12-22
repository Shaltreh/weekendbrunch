import { useState,type FormEvent } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { ArrowRight,CalendarDays,Check,CreditCard,ShoppingBag } from 'lucide-react';
import { motion,useReducedMotion } from 'framer-motion';
import { EmptyState } from '../components/common';
import { OrderSummary } from '../components/Cart';
import { useShop } from '../context/Shop';
import { brand,money } from '../config/brand';
import { menu } from '../data/menu';
import { bookingValid,prettyDate,slotLabel,totals,type DemoOrder } from '../data/ordering';
export function CheckoutPage() {
  const shop=useShop();
  const navigate=useNavigate();
  const [error,setError]=useState('');
  const booking=shop.booking;
  const pricing=totals(shop.lines,menu,booking?.method??'delivery',shop.coupon);
  if(!shop.count || pricing.subtotal<brand.minimumOrder) return <div className="wrap page"><EmptyState title="Your brunch order" description={`Add at least ${money(brand.minimumOrder)} of food to check out.`}><Link className="button primary" to="/menu">Explore Menu</Link></EmptyState></div>;
  if(!booking || !bookingValid(booking)) return <div className="wrap page"><EmptyState title="Choose a brunch slot" description="Pick an available weekend date and time before checking out."><Link className="button primary" to="/booking?next=checkout">Pre-book Your Brunch</Link></EmptyState></div>;
  const delivery=booking.method==='delivery';
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const name=String(data.get('name')??'').trim();
    if(!name || (delivery&&['address','house','locality'].some(field=>!String(data.get(field)??'').trim()))) {setError('Enter your name and complete all required address fields.');return;}
    if(!booking || !bookingValid(booking)) {setError('Your slot is no longer available. Choose another weekend slot.');return;}
    const id='WB-DEMO-'+Math.random().toString(36).slice(2,8).toUpperCase();
    const order:DemoOrder={id,name,lines:shop.lines,booking,pricing};
    shop.setOrder(order);
    shop.clear();
    shop.setBooking(null);
    navigate('/confirmation',{replace:true});
  }
  return <div className="wrap page"><div className="page-intro"><p className="eyebrow"><ShoppingBag size={16}/> GUEST CHECKOUT</p><h1>Almost brunch time.</h1><p>Review your details and place a demo order.</p></div><div className="order-layout">
    <form className="panel flow" onSubmit={submit}><fieldset><legend>Customer details</legend><div className="field-grid"><label className="field">Full name<input name="name" autoComplete="name" required maxLength={100}/></label><label className="field">Mobile number<input name="mobile" type="tel" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number" placeholder="10-digit mobile number"/></label><label className="field wide">Email (optional)<input name="email" type="email" autoComplete="email"/></label></div></fieldset>
    {delivery&&<fieldset><legend>Delivery address</legend><div className="field-grid"><label className="field wide">Address<input required name="address" autoComplete="street-address"/></label><label className="field">Apartment or house number<input required name="house"/></label><label className="field">Locality<input required name="locality" autoComplete="address-level3"/></label><label className="field">PIN code<input name="pin" readOnly value={booking.pin}/></label><label className="field">Landmark (optional)<input name="landmark"/></label></div></fieldset>}
    <fieldset><legend>Payment preference</legend><label className="option-row"><span><input type="radio" name="payment" value="cash" defaultChecked/> {delivery?'Cash on Delivery':'Cash on Pickup'}</span></label><label className="option-row"><span><input type="radio" name="payment" value="upi"/> UPI Demo</span><CreditCard size={17}/></label><p className="fine-print">Payment is simulated. No credentials are collected and no payment is processed.</p></fieldset>
    {error&&<p className="error" role="alert">{error}</p>}<button className="button primary full" type="submit">Place Demo Order · {money(pricing.total)} <ArrowRight size={17}/></button></form>
    <aside className="panel"><h2>Order summary</h2><div className="booking-summary"><CalendarDays size={18}/><div><strong>{prettyDate(booking.date)}</strong><p>{slotLabel(booking.hour)} · {delivery?'Delivery':'Self pickup'}</p><Link className="text-link" to="/booking?next=checkout">Change slot or PIN</Link></div></div><OrderSummary lines={shop.lines} pricing={pricing}/></aside>
  </div></div>;
}
export function ConfirmationPage() {
  const {order}=useShop();
  const reduced=useReducedMotion();
  if(!order) return <div className="wrap page"><EmptyState title="No demo order to show" description="Your confirmation appears immediately after checkout."><Link className="button primary" to="/">Return to Home</Link></EmptyState></div>;
  return <div className="wrap page"><div className="panel confirmation"><motion.div className="success-check" initial={reduced?false:{scale:.5,opacity:0}} animate={{scale:1,opacity:1}} transition={{duration:.4}}><Check size={37}/></motion.div><p className="eyebrow">DEMO ORDER CONFIRMED</p><h1>Thanks, {order.name}!</h1><p>Your demo brunch order is confirmed. Here’s to a delicious weekend.</p><p><strong>{order.id}</strong></p><p>{prettyDate(order.booking.date)} · {slotLabel(order.booking.hour)} · {order.booking.method==='delivery'?'Delivery':'Self pickup'}</p><OrderSummary lines={order.lines} pricing={order.pricing}/><Link className="button primary" to="/">Return to Home <ArrowRight size={17}/></Link></div></div>;
}
