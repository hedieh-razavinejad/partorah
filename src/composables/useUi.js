import { reactive } from 'vue'
import { logError } from '../services/logs.js'

export const ui=reactive({rev:0,toast:'',sheet:null,confirm:null,expired:false});
export const touch=()=>ui.rev++;
export let toastTimer;
export const toast=m=>{ui.toast=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast='',3000)};
export const openForm=(table,opts)=>ui.sheet={kind:'form',table,n:Date.now(),...opts};
export const openItem=item=>ui.sheet={kind:'item',item,n:Date.now()};
export const closeSheet=()=>ui.sheet=null;
export const askDelete=(name,note,run)=>ui.confirm={name,note,run};
/* اجرای عملیات async از صفحه‌ها: موفقیت فقط بعد از تمام‌شدن واقعی؛ خطا به‌صورت پیام قابل‌فهم */
export const attempt=async(fn,success)=>{
  try{const value=await fn();touch();if(success)toast(success);return{ok:true,value}}
  catch(e){logError(e||{});toast((e&&e.message)||'انجام نشد. دوباره تلاش کنید.');return{ok:false,error:e}}
};
