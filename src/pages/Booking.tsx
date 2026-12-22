import { useEffect,useState } from 'react';
import { useNavigate,useSearchParams } from 'react-router-dom';
import { ArrowRight,CalendarDays,Clock3,MapPin,Store,Truck } from 'lucide-react';
import { useShop } from '../context/Shop';
import { bookingValid,prettyDate,slotLabel,slots,slotState,supportsDelivery,weekendDates,type Booking } from '../data/ordering';
import { brand,money } from '../config/brand';

export function BookingPage() {
  const shop=useShop();
  const navigate=useNavigate();
  const [params]=useSearchParams();
  const [now,setNow]=useState(()=>new Date());
  useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),15000);return ()=>window.clearInterval(timer);},[]);
  const dates=weekendDates(now);
  const [date,setDate]=useState(shop.booking?.date??dates[0]);
  const [hour,setHour]=useState(shop.booking?.hour??0);
  const [method,setMethod]=useState<Booking['method']>(shop.booking?.method??'delivery');
  const [pin,setPin]=useState(shop.booking?.pin??'');
  const [error,setError]=useState('');
  const selectedDate=dates.includes(date)?date:dates[0];
  const selectedHour=selectedDate===date && slotState(date,hour,now)==='Available'?hour:0;
  return <div className="wrap page"><div className="page-intro"><p className="eyebrow"><CalendarDays size={16}/> SATURDAY &amp; SUNDAY</p><h1>Pre-book Your Brunch</h1><p>Choose a weekend morning and leave the cooking to us.</p></div>
    <div className="order-layout"><form className="panel flow" onSubmit={event=>{
      event.preventDefault();
      const booking={date:selectedDate,hour:selectedHour,method,pin:method==='delivery'?pin.trim():''};
      if (!selectedHour) {setError('Choose an available time slot.');return;}
      if(method==='delivery'&&!supportsDelivery(pin)) {setError('This PIN code is outside our demo delivery area.');return;}
      if(!bookingValid(booking)) {setError('This slot has expired. Please choose another time.');setNow(new Date());return;}
      shop.setBooking(booking);shop.notify('Your demo brunch slot is selected.');
      navigate(params.get('next')==='checkout'&&shop.count>0?'/checkout':'/menu');
    }}>
      <fieldset><legend>Choose a weekend date</legend><div className="choice-grid" role="group" aria-label="Weekend dates">{dates.map(value=><button className="choice" type="button" aria-pressed={value===selectedDate} key={value} onClick={()=>{setDate(value);setHour(0);setError('');}}><CalendarDays size={16}/> {prettyDate(value)}</button>)}</div></fieldset>
      <fieldset><legend>Choose a time slot</legend><p className="fine-print">All times are in India Standard Time.</p><div className="choice-grid">{slots.map(slot=>{
        const status=slotState(selectedDate,slot.hour,now);
        return <button className="choice slot" type="button" disabled={status!=='Available'} aria-pressed={selectedHour===slot.hour} key={slot.hour} onClick={()=>{setDate(selectedDate);setHour(slot.hour);setError('');}}><span>{slot.label}</span>{status!=='Available'&&<small>{status}</small>}</button>;
      })}</div></fieldset>
      <fieldset><legend>How would you like your brunch?</legend><div className="choice-grid"><button type="button" className="choice" aria-pressed={method==='delivery'} onClick={()=>{setMethod('delivery');setError('');}}><Truck size={17}/> Home delivery</button><button type="button" className="choice" aria-pressed={method==='pickup'} onClick={()=>{setMethod('pickup');setError('');}}><Store size={17}/> Self pickup</button></div></fieldset>
      {method==='delivery'&&<label className="field">Delivery PIN code<input inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" maxLength={6} value={pin} onChange={event=>{setPin(event.target.value);setError('');}} placeholder={brand.deliveryPins[0]} aria-describedby="demo-pins"/><small id="demo-pins">Demo PINs · {brand.deliveryPins.join(', ')}</small></label>}
      {error&&<p className="error" role="alert">{error}</p>}<button type="submit" className="button primary">Save Slot &amp; Continue <ArrowRight size={17}/></button>
    </form><aside className="panel booking-preview"><p className="eyebrow"><Clock3 size={16}/> YOUR BRUNCH SLOT</p><h2>{prettyDate(selectedDate)}</h2><p>{selectedHour?slotLabel(selectedHour):'Select a time slot'}</p><p><MapPin size={17}/> {method==='delivery'?'Home delivery · '+money(brand.deliveryCharge):'Self pickup · Free'}</p><p className="fine-print">Slot and delivery availability are simulated. Your selection is held for this session only.</p></aside></div>
  </div>;
}
