import { useEffect,useState } from 'react';
import { Link,NavLink,useLocation } from 'react-router-dom';
import { AnimatePresence,motion,useReducedMotion } from 'framer-motion';
import { ArrowRight,Clock3,Instagram,Menu as MenuIcon,MessageCircle,ShoppingBag,Sun,X } from 'lucide-react';
import { BrandLogo } from './common';
import { useShop } from '../context/Shop';
import { brand,money } from '../config/brand';
import { menu } from '../data/menu';
import { bookingValid,prettyDate,slotLabel,totals } from '../data/ordering';
const nav=[['/','Home'],['/menu','Menu'],['/about','About']];
export function Header() {
  const [open,setOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const {count,setDrawer}=useShop();
  const location=useLocation();
  const reduced=useReducedMotion();
  useEffect(()=>setOpen(false),[location.pathname]);
  useEffect(()=>{const update=()=>setScrolled(window.scrollY>12);update();window.addEventListener('scroll',update,{passive:true});return ()=>window.removeEventListener('scroll',update);},[]);
  const links=nav.map(([href,label])=><NavLink key={href} end={href==='/'} to={href} onClick={()=>setOpen(false)}>{label}</NavLink>);
  return <><a className="skip" href="#main">Skip to content</a><Link className="announcement" to="/booking"><Sun size={14}/> Saturday &amp; Sunday Exclusive <span aria-hidden="true">|</span> Pre-book Your Weekend Brunch <ArrowRight size={14}/></Link>
  <header className={scrolled?'site-header scrolled':'site-header'}><div className="wrap navbar"><BrandLogo/><nav className="desktop-nav" aria-label="Main navigation">{links}</nav><div className="nav-actions"><button className="cart-trigger" aria-label={`Open cart, ${count} items`} onClick={()=>{setOpen(false);setDrawer(true);}}><ShoppingBag size={18}/><span className="desktop-label">Cart</span><motion.span className="cart-count" key={count} initial={reduced?false:{scale:.78}} animate={{scale:1}}>{count}</motion.span></button><button className="icon-button hamburger" onClick={()=>setOpen(!open)} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="mobile-nav">{open?<X/>:<MenuIcon/>}</button></div></div>
  <AnimatePresence>{open&&<motion.nav id="mobile-nav" aria-label="Mobile navigation" className="mobile-nav" initial={{opacity:0,y:reduced?0:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{links}</motion.nav>}</AnimatePresence></header></>;
}
export function useWhatsApp() {
  const {lines,booking,notify}=useShop();
  return ()=>{
    const number=brand.whatsapp.replace(/[\s+()-]/g,'');
    if (!/^[1-9]\d{7,14}$/.test(number)) {notify('WhatsApp is in demo mode. A business number hasn’t been configured yet.');return;}
    const items=lines.map(line=>{
      const item=menu.find(food=>food.id===line.itemId);
      const options=item?.options.filter(option=>line.optionIds.includes(option.id)).map(option=>option.label) ?? [];
      const details=[...options,line.spice,line.notes].filter(Boolean).join(', ');
      return `${line.quantity} × ${item?.name}${details ? ' ('+details+')' : ''}`;
    });
    const timing=booking && bookingValid(booking) ? `${prettyDate(booking.date)}, ${slotLabel(booking.hour)} · ${booking.method}${booking.method==='delivery'?' · PIN '+booking.pin:''}` : '';
    const message=['Hi The Weekend Brunch!',...items,timing].filter(Boolean).join('\n');
    window.open('https://wa.me/'+number+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  };
}
export function Footer() {
  const whatsapp=useWhatsApp();
  const {notify}=useShop();
  return <footer><div className="wrap footer-grid"><div><BrandLogo/><p>{brand.tagline}</p><div className="socials">{brand.instagram ? <a className="icon-button" href={brand.instagram} aria-label="Instagram"><Instagram size={18}/></a> : <button className="icon-button" aria-label="Instagram" onClick={()=>notify('Instagram will be available once the café profile is configured.')}><Instagram size={18}/></button>}{brand.flags.whatsapp&&<button className="icon-button" aria-label="WhatsApp" onClick={whatsapp}><MessageCircle size={18}/></button>}</div></div><div><h3>Explore</h3>{nav.map(([href,label])=><Link key={href} to={href}>{label}</Link>)}<Link to="/booking">Pre-book brunch</Link></div><div><h3>Weekend hours</h3><p><Clock3 size={16}/> {brand.days}</p><p>{brand.hours} IST</p><Link to="/booking">Delivery &amp; self pickup</Link></div><div><h3>Get in touch</h3>{brand.email ? <a href={'mailto:'+brand.email}>{brand.email}</a>:<p>Email coming soon</p>}{brand.contactNumber?<a href={'tel:'+brand.contactNumber}>{brand.contactNumber}</a>:<p>Phone coming soon</p>}<p className="fine-print">Illustrative menu and imagery.</p></div></div><div className="wrap footer-bottom"><span>Made with love, served on weekends.</span><div><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms and conditions</Link></div></div></footer>;
}
export function FloatingActions() {
  const {toast,count,lines,booking,coupon,setDrawer}=useShop();
  const whatsapp=useWhatsApp();
  const location=useLocation();
  const showCart=count>0 && !['/checkout','/confirmation'].includes(location.pathname);
  return <><div className="toast-region" role="status"><AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>{toast}</motion.div>}</AnimatePresence></div>
  {brand.flags.whatsapp&&<button className={'whatsapp '+(showCart?'above-cart':'')} aria-label="Chat on WhatsApp" onClick={whatsapp}><MessageCircle size={23}/></button>}
  {showCart&&<button className="mobile-cart" onClick={()=>setDrawer(true)}><ShoppingBag size={18}/> {count} {count===1?'item':'items'} <span>View cart · {money(totals(lines,menu,booking?.method??'delivery',coupon).total)}</span><ArrowRight size={17}/></button>}</>;
}
