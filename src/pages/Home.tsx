import { ArrowDownRight,ArrowRight,CalendarDays,Coffee,Leaf,Sparkles,Sun,Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion,useReducedMotion,useScroll,useTransform } from 'framer-motion';
import { AnimatedSection,ImageWithFallback } from '../components/common';
import { homeCategories,image } from '../data/menu';

function HeroSection() {
  const reduced=useReducedMotion();
  const {scrollY}=useScroll();
  const shift=useTransform(scrollY,[0,550],[0,26],{clamp:true});
  const entrance=(delay:number)=>({initial:reduced?false as const:{opacity:0,y:16},animate:{opacity:1,y:0},transition:{duration:.55,delay:reduced?0:delay}});
  return <section className="hero"><div className="wrap hero-grid"><div className="hero-copy">
    <motion.p {...entrance(0)} className="eyebrow"><Sun size={17}/> YOUR WEEKEND FOOD DESTINATION</motion.p>
    <motion.h1 {...entrance(.07)}>Lazy Mornings.<br/><em>Delicious Brunch.</em></motion.h1>
    <motion.p {...entrance(.14)} className="hero-description">From crispy dosas to fluffy pancakes, enjoy your favourite brunch delivered to your doorstep.</motion.p>
    <motion.div {...entrance(.21)} className="actions"><Link className="button primary" to="/menu">Explore Menu <ArrowRight size={18}/></Link><Link className="button secondary" to="/booking"><CalendarDays size={17}/> Pre-book Your Brunch</Link></motion.div>
  </div><motion.div className="hero-visual" {...entrance(.1)}>
    <svg className="hero-rays" viewBox="0 0 94 85" aria-hidden="true"><path d="M5 64c22 2 39-15 39-36M22 77c29-4 51-28 49-56M42 83c26-9 47-32 49-59" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
    <div className="hero-photo"><motion.div style={{y:reduced?0:shift}}><ImageWithFallback src={image('hero')} alt="Belgian waffles with berries, pancakes and coffee in warm morning light" priority/></motion.div></div>
    <div className="photo-tag"><Coffee size={20}/><span><strong>Sweet Mornings</strong><small>Slow sips, happy bites.</small></span><svg className="steam" viewBox="0 0 32 28" aria-hidden="true"><path d="M8 24C19 15 4 14 14 3m7 21C32 15 17 14 27 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></div>
  </motion.div></div></section>;
}
const benefits=[
  [Leaf,'Freshly Prepared','Made fresh for your weekend.'],
  [CalendarDays,'Weekend Exclusive','Saturday & Sunday, 8 AM – 2 PM.'],
  [Truck,'Doorstep Delivery','Your brunch comes to you.'],
] as const;
function BrandBenefits() {
  return <section className="benefits"><div className="wrap benefit-grid">{benefits.map(([Icon,title,description])=><div className="benefit" key={title}><span className="benefit-icon"><Icon size={23}/></span><div><h2>{title}</h2><p>{description}</p></div></div>)}</div></section>;
}
function CategoryGrid() {
  return <AnimatedSection className="wrap category-section"><div className="section-head"><div><p className="eyebrow"><span/> THE BRUNCH TABLE</p><h2>Explore Our Brunch Menu</h2></div><Link className="text-link" to="/menu">View full menu <ArrowRight size={17}/></Link></div><div className="category-grid">{homeCategories.map(([key,label,description])=><Link className="category-card" to={'/menu?category='+key} key={key}><ImageWithFallback src={image(key)} alt={label+' served on a café table'}/><div className="category-caption"><div><h3>{label}</h3><span>{description}</span></div><ArrowDownRight size={22} aria-hidden="true"/></div></Link>)}</div></AnimatedSection>;
}
function WeekendSpecials() {
  return <AnimatedSection className="wrap promo-wrap"><div className="promo"><div><p className="eyebrow"><Sparkles size={16}/> WEEKEND SPECIALS</p><h2>Make Your Weekend Special</h2><p>Discover freshly prepared favourites for your perfect weekend morning.</p><Link to="/menu?special=1" className="button primary">Explore Weekend Specials <ArrowRight size={17}/></Link></div><ImageWithFallback src={image('pancakes')} alt="Blueberry pancakes with maple syrup"/></div></AnimatedSection>;
}
export function Home() {
  return <><HeroSection/><BrandBenefits/><CategoryGrid/><WeekendSpecials/></>;
}
