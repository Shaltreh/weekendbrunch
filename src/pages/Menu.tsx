import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence,motion,useReducedMotion } from 'framer-motion';
import { Leaf,Plus,Search,SlidersHorizontal,Sparkles,Utensils } from 'lucide-react';
import { Dialog,EmptyState,ImageWithFallback,QuantitySelector } from '../components/common';
import { useShop } from '../context/Shop';
import { money } from '../config/brand';
import { categories,filterMenu,menu,type Food } from '../data/menu';
import { makeLine,spiceLevels,unitPrice } from '../data/ordering';

function FoodCard({food}:{food:Food}) {
  const shop=useShop();
  const line=makeLine(food,[],'','',1);
  const quantity=shop.lines.find(item=>item.key===line.key)?.quantity??0;
  return <article className="food-card">
    <button className="food-photo" onClick={()=>shop.setProduct(food)} aria-label={'View '+food.name}><ImageWithFallback src={food.image} alt={categories[food.category]+' serving suggestion'}/></button>
    {(food.popular || food.special)&&<span className="food-badge">{food.special?<Sparkles size={13}/>:null}{food.special?'Weekend special':'Bestseller'}</span>}
    <div className="food-body"><div className="food-meta"><span className={food.vegetarian?'veg':'nonveg'}>{food.vegetarian?<Leaf size={13}/>:<Utensils size={13}/>} {food.vegetarian?'Vegetarian':'Contains egg'}</span><span>{food.portion}</span></div><h2><button className="plain" onClick={()=>shop.setProduct(food)}>{food.name}</button></h2><p>{food.description}</p><small className="allergens">Allergens · {food.allergens}</small>
    <div className="food-actions"><strong>{money(food.price)}</strong>{quantity>0?<QuantitySelector value={quantity} onChange={value=>shop.quantity(line.key,value)} label={food.name}/>:<button className="button secondary compact" onClick={()=>shop.add(line)} aria-label={'Add '+food.name+' to cart'}><Plus size={16}/> Add</button>}</div>
    {(food.options.length>0||food.spice)&&<button className="text-link customise" onClick={()=>shop.setProduct(food)}>Customise <SlidersHorizontal size={13}/></button>}</div>
  </article>;
}
export function ProductModal({food,onClose}:{food:Food;onClose:()=>void}) {
  const {add}=useShop();
  const [options,setOptions]=useState<string[]>([]);
  const [notes,setNotes]=useState('');
  const [spice,setSpice]=useState('');
  const [quantity,setQuantity]=useState(1);
  const line=makeLine(food,options,spice,notes,quantity);
  return <Dialog title={food.name} variant="product" onClose={onClose}><ImageWithFallback className="product-photo" src={food.image} alt={categories[food.category]+' serving suggestion'}/><div className="product-body"><h2>{food.name}</h2><p>{food.description}</p><p className="muted">{money(food.price)} · {food.portion} · {food.vegetarian?'Vegetarian':'Contains egg'}</p><p className="fine-print">Allergens · {food.allergens}. Add-ons may change allergens.</p>
    {food.options.length>0&&<fieldset><legend>Make it yours</legend>{food.options.map(option=><label className="option-row" key={option.id}><span><input type="checkbox" checked={options.includes(option.id)} onChange={event=>setOptions(event.target.checked?[...options,option.id]:options.filter(id=>id!==option.id))}/> {option.label}</span><span>+{money(option.price)}</span></label>)}</fieldset>}
    {food.spice&&<label className="field">Spice level<select value={spice} onChange={event=>setSpice(event.target.value)}><option value="">Kitchen default</option>{spiceLevels.map(level=><option key={level}>{level}</option>)}</select></label>}
    <label className="field">Special cooking instructions<textarea maxLength={180} value={notes} onChange={event=>setNotes(event.target.value)} placeholder="Optional. Please avoid personal information." rows={2}/></label>
    </div><div className="product-actions"><QuantitySelector value={quantity} onChange={setQuantity} min={1} label={food.name}/><button className="button primary" onClick={()=>{add(line);onClose();}}>Add to Cart · {money(unitPrice(food,line)*quantity)}</button></div></Dialog>;
}
const tabs=[['all','All'],...Object.entries(categories),['pizza-pasta','Pizza & Pasta']];
export function MenuPage() {
  const [params,setParams]=useSearchParams();
  const reduced=useReducedMotion();
  const filters={category:params.get('category')||'all',query:params.get('q')||'',vegetarian:params.has('veg'),popular:params.has('popular'),special:params.has('special'),sort:params.get('sort')||''};
  const foods=filterMenu(menu,filters);
  function update(key:string,value:string) {
    const next=new URLSearchParams(params);
    if(value) next.set(key,value); else next.delete(key);
    setParams(next,{replace:true,preventScrollReset:true});
  }
  return <div className="wrap page menu-page"><div className="page-intro"><p className="eyebrow"><Utensils size={16}/> THE BRUNCH TABLE</p><h1>{filters.special?'Weekend Specials':'The Brunch Menu'}</h1><p>{filters.special?'A few favourite dishes, available on Saturdays and Sundays.':'Crisp, fluffy, tawa-fresh and everything in between.'}</p></div>
    <div className="menu-controls"><div className="search-row"><label className="search"><Search size={19}/><input type="search" aria-label="Search food" placeholder="Search waffles, dosa, pancakes…" value={filters.query} onChange={event=>update('q',event.target.value)}/></label><select aria-label="Sort by price" value={filters.sort} onChange={event=>update('sort',event.target.value)}><option value="">Sort by price</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
    <div className="category-tabs" role="group" aria-label="Menu categories">{tabs.map(([key,label])=><button type="button" className="chip" aria-pressed={filters.category===key} key={key} onClick={()=>update('category',key==='all'?'':key)}>{label}</button>)}</div>
    <div className="filter-row"><button className="chip" aria-pressed={filters.vegetarian} onClick={()=>update('veg',filters.vegetarian?'':'1')}><Leaf size={15}/> Vegetarian</button><button className="chip" aria-pressed={filters.popular} onClick={()=>update('popular',filters.popular?'':'1')}>Popular</button><button className="chip" aria-pressed={filters.special} onClick={()=>update('special',filters.special?'':'1')}><Sparkles size={15}/> Weekend specials</button>{params.size>0&&<button className="text-link" onClick={()=>setParams({}, {replace:true})}>Clear filters</button>}</div></div>
    <p className="result-count" role="status">{foods.length} {foods.length===1?'dish':'dishes'}</p>
    {foods.length===0&&<EmptyState title="No dishes found" description="Try another search or reset your filters."><button className="button primary" onClick={()=>setParams({})}>Clear filters</button></EmptyState>}
    <div className="food-grid"><AnimatePresence initial={false}>{foods.map((food,index)=><motion.div layout={!reduced} key={food.id} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={reduced?{opacity:0}:{opacity:0,transition:{duration:.1}}} transition={{duration:reduced?0:.23,delay:reduced?0:Math.min(index,6)*.025}}><FoodCard food={food}/></motion.div>)}</AnimatePresence></div>
  </div>;
}
