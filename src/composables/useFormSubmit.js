import { ref } from 'vue'
import { logError } from '../services/logs.js'
import { touch, toast, closeSheet } from './useUi.js'

/* useFormSubmit: تابع run می‌تواند مقدار عادی یا Promise برگرداند.
   پیام موفقیت فقط بعد از تمام‌شدن واقعی عملیات نمایش داده می‌شود؛
   هنگام خطا فرم باز می‌ماند و داده‌های کاربر حفظ می‌شود. */
export function useFormSubmit(run){
  const busy=ref(false),error=ref(''),errorField=ref('');
  const submit=async()=>{
    if(busy.value)return;
    error.value='';errorField.value='';busy.value=true;
    try{
      const message=await run();
      touch();closeSheet();toast(typeof message==='string'&&message?message:'ذخیره شد');
    }catch(e){
      error.value=(e&&e.message)||'ذخیره نشد. دوباره تلاش کنید.';
      errorField.value=(e&&e.field)||'';
      logError(e||{});
    }finally{busy.value=false}
  };
  return{busy,error,errorField,submit};
}
