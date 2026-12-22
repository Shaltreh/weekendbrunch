import { useEffect,useRef,type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion,useReducedMotion } from 'framer-motion';
import { Minus,Plus,X } from 'lucide-react';
import { brand } from '../config/brand';
export function BrandLogo() {
  return <Link className="brand" to="/" aria-label={brand.name+' home'}><img src={brand.logo} width="42" height="42" alt=""/><span>The Weekend<strong>Brunch<span>.</span></strong></span></Link>;
}
export function ImageWithFallback({src,alt,priority=false,className=''}:{src:string;alt:string;priority?:boolean;className?:string}) {
  return <img className={className} src={src} alt={alt} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} decoding="async" onError={event=>{const img=event.currentTarget;if (!img.src.endsWith('/illustrations/fallback.svg')) img.src='/illustrations/fallback.svg';}}/>;
}
export function AnimatedSection({children,className=''}:{children:ReactNode;className?:string}) {
  const reduced=useReducedMotion();
  return <motion.section className={className} initial={reduced?false:{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.12}} transition={{duration:.42}}>{children}</motion.section>;
}
export function QuantitySelector({value,onChange,min=0,label='item'}:{value:number;onChange:(value:number)=>void;min?:number;label?:string}) {
  return <div className="quantity"><button type="button" disabled={value<=min} onClick={()=>onChange(value-1)} aria-label={'Decrease '+label}><Minus size={16}/></button><motion.span key={value} initial={{opacity:.5}} animate={{opacity:1}} aria-live="polite">{value}</motion.span><button type="button" disabled={value>=99} onClick={()=>onChange(value+1)} aria-label={'Increase '+label}><Plus size={16}/></button></div>;
}
export function EmptyState({title,description,children}:{title:string;description:string;children:ReactNode}) {
  return <div className="empty"><h2>{title}</h2><p>{description}</p>{children}</div>;
}
export function Dialog({title,onClose,children,variant}:{title:string;onClose:()=>void;children:ReactNode;variant:'drawer'|'product'}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const node=dialog.current;
    node?.showModal();
    const old=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{node?.close();document.body.style.overflow=old;};
  },[]);
  return <motion.dialog ref={dialog} className={'dialog '+variant} aria-label={title} onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===event.currentTarget) onClose();}} initial={reduced?false:{opacity:0,x:variant==='drawer'?55:0,y:variant==='product'?22:0}} animate={{opacity:1,x:0,y:0}} exit={reduced?{opacity:0}:{opacity:0,x:variant==='drawer'?55:0,y:variant==='product'?22:0}} transition={{duration:reduced?0:.22}}>
    <div className="dialog-inner"><button type="button" className="icon-button dialog-close" onClick={onClose} aria-label={'Close '+title}><X size={21}/></button>{children}</div>
  </motion.dialog>;
}
