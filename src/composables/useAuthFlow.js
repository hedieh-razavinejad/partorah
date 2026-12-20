import { ref, onUnmounted } from 'vue'
import { latin } from '../utils/date.js'
import { fail } from '../utils/errors.js'
import { logError } from '../services/logs.js'
import { auth } from '../services/auth.js'

/* منطق دو مرحله‌ای ورود/ثبت‌نام (شماره موبایل ← کد تأیید). نمایش در AuthSwitch است. */
export function useAuthFlow(mode){
  const step=ref(1),phone=ref(''),name=ref(''),email=ref(''),code=ref(''),sms=ref(''),error=ref(''),missing=ref(false),wait=ref(0);
  let timer;
  onUnmounted(()=>clearInterval(timer));
  const send=()=>{
    error.value='';missing.value=false;phone.value=latin(phone.value).trim();
    try{
      if(mode==='register'&&!name.value.trim())throw fail(422,'VAL-01','نام نمایشی را وارد کنید.');
      sms.value=auth.requestCode(phone.value,mode,{name:name.value.trim(),email:email.value.trim()});
      step.value=2;code.value='';wait.value=60;clearInterval(timer);
      timer=setInterval(()=>{if(--wait.value<=0)clearInterval(timer)},1000);
    }catch(e){error.value=e.message;missing.value=e.code==='NOT_REGISTERED';logError(e)}
  };
  /* true یعنی کد درست بود و نشست ساخته شد */
  const verify=()=>{
    error.value='';
    try{auth.verify(phone.value,code.value);return true}
    catch(e){error.value=e.message;logError(e);return false}
  };
  const back=()=>{step.value=1;error.value='';code.value=''};
  return{step,phone,name,email,code,sms,error,missing,wait,send,verify,back};
}
