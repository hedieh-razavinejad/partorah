/* v-reveal: وقتی عنصر وارد دید شد کلاس «in» می‌گیرد (ورود نرم). بدون IntersectionObserver یا با کاهش حرکت، بلافاصله دیده می‌شود. */
const calm=()=>typeof window==='undefined'||!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches||typeof IntersectionObserver==='undefined';
let io=null;
const observer=()=>io||(io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'}));
export const vReveal={
  mounted(el,b){el.classList.add('rv');if(b.value)el.style.setProperty('--d',b.value+'ms');if(calm()){el.classList.add('in');return}observer().observe(el)},
  unmounted(el){if(io)io.unobserve(el)}
};
