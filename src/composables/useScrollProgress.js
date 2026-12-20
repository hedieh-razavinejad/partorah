import { onMounted, onUnmounted } from 'vue'
import { progressOf } from '../utils/scroll.js'

/* پیشرفت عبور یک بخش از صفحه‌نمایش: ۰ وقتی تازه از پایین پیدا می‌شود، ۱ وقتی تقریباً کامل دیده شده.
   اسکرول طبیعی می‌ماند؛ فقط یک متغیر CSS (--p) به‌روز می‌شود. */
const calm=()=>typeof window==='undefined'||!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useScrollProgress(getEl){
  let raf=0;
  const apply=()=>{raf=0;const el=getEl();if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--p',calm()?1:progressOf(r.top,r.height,window.innerHeight).toFixed(3))};
  const onScroll=()=>{if(!raf)raf=requestAnimationFrame(apply)};
  onMounted(()=>{apply();window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true})});
  onUnmounted(()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);if(raf)cancelAnimationFrame(raf)});
}
