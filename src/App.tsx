import { useEffect } from 'react';
import { Link,Route,Routes,useLocation } from 'react-router-dom';
import { AnimatePresence,MotionConfig,motion,useReducedMotion } from 'framer-motion';
import { useShop } from './context/Shop';
import { CartDrawer } from './components/Cart';
import { EmptyState } from './components/common';
import { FloatingActions,Footer,Header } from './components/Layout';
import { Home } from './pages/Home';
import { MenuPage,ProductModal } from './pages/Menu';
import { AboutPage,PolicyPage } from './pages/About';
import { BookingPage } from './pages/Booking';
import { CheckoutPage,ConfirmationPage } from './pages/Checkout';
const metadata:Record<string,[string,string]>={
  '/':['Fresh Weekend Breakfast & Brunch','Enjoy freshly prepared waffles, pancakes, parathas, dosa, idli, pasta, pizza, sandwiches and healthy breakfast favourites. Pre-book your Saturday and Sunday brunch.'],
  '/menu':['Brunch Menu','Explore breakfasts and café favourites, from Belgian waffles to tawa-fresh dosas.'],
  '/about':['Our Story','A weekend-only cloud kitchen bringing Indian breakfasts and continental brunch to the same table.'],
  '/booking':['Pre-book Your Brunch','Pick a Saturday or Sunday delivery or self pickup slot.'],
  '/checkout':['Guest Checkout','Review your weekend brunch basket and place a demo order.'],
  '/confirmation':['Demo Order Confirmation','Review your simulated brunch order.'],
  '/privacy':['Privacy Policy','How this demo handles your cart and checkout details.'],
  '/terms':['Terms and Conditions','Terms for the Weekend Brunch ordering demo.'],
};
export function App() {
  const location=useLocation();
  const reduced=useReducedMotion();
  const {drawer,product,setProduct}=useShop();
  useEffect(()=>{
    const [title,description]=metadata[location.pathname]??['Page Not Found','Return to The Weekend Brunch.'];
    document.title=location.pathname==='/'?'The Weekend Brunch | '+title:title+' | The Weekend Brunch';
    document.querySelector('meta[name="description"]')?.setAttribute('content',description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content',document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description);
    window.scrollTo({top:0,behavior:'instant'});
  },[location.pathname]);
  return <MotionConfig reducedMotion="user"><Header/><motion.main id="main" className="relative" tabIndex={-1} key={location.pathname} initial={reduced?false:{opacity:.75}} animate={{opacity:1}} transition={{duration:.24}}><Routes>
    <Route path="/" element={<Home/>}/><Route path="/menu" element={<MenuPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/booking" element={<BookingPage/>}/><Route path="/checkout" element={<CheckoutPage/>}/><Route path="/confirmation" element={<ConfirmationPage/>}/><Route path="/privacy" element={<PolicyPage privacy/>}/><Route path="/terms" element={<PolicyPage privacy={false}/>}/><Route path="*" element={<div className="wrap page"><EmptyState title="This table is empty" description="We couldn’t find that page."><Link className="button primary" to="/">Return to Home</Link></EmptyState></div>}/>
  </Routes></motion.main><Footer/><FloatingActions/><AnimatePresence>{drawer&&<CartDrawer key="cart"/>}{product&&<ProductModal key={product.id} food={product} onClose={()=>setProduct(null)}/>}</AnimatePresence></MotionConfig>;
}
