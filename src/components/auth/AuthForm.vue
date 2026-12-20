<script>
import { ref, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fa, latin } from '../../utils/date.js'
import { fail } from '../../utils/errors.js'
import { logError } from '../../services/logs.js'
import { auth } from '../../services/auth.js'
import { ui, touch } from '../../composables/useUi.js'
import Logo from '../common/AppLogo.vue'
import '../../assets/landing.css'
import '../../assets/public.css'

export default {props:['mode'],components:{Logo},
  setup(props){
    const router=useRouter(),route=useRoute();
    const busy=ref(false),step=ref(1),phone=ref(''),name=ref(''),email=ref(''),code=ref(''),sms=ref(''),error=ref(''),missing=ref(false),wait=ref(0);
    let timer;
    onUnmounted(()=>clearInterval(timer));
    const send=()=>{
      error.value='';missing.value=false;phone.value=latin(phone.value).trim();
      try{
        if(props.mode==='register'&&!name.value.trim())throw fail(422,'VAL-01','نام نمایشی را وارد کنید.');
        sms.value=auth.requestCode(phone.value,props.mode,{name:name.value.trim(),email:email.value.trim()});
        step.value=2;code.value='';wait.value=60;clearInterval(timer);
        timer=setInterval(()=>{if(--wait.value<=0)clearInterval(timer)},1000);
      }catch(e){error.value=e.message;missing.value=e.code==='NOT_REGISTERED';logError(e)}
    };
    const verify=()=>{
      error.value='';
      try{auth.verify(phone.value,code.value);ui.expired=false;touch();
        const to=String(route.query.redirect||'');
        router.replace(to.startsWith('/')&&!to.startsWith('//')?to:'/dashboard');
      }catch(e){error.value=e.message;logError(e)}
    };
    /* ورود آزمایشی: بدون OTP و فقط برای حساب نمایشی (auth.startDemo) */
    const demo=async()=>{
      if(busy.value)return;
      busy.value=true;error.value='';
      try{auth.startDemo();ui.expired=false;touch();await router.replace('/dashboard')}
      catch(e){error.value=e.message;logError(e)}
      finally{busy.value=false}
    };
    return{busy,step,phone,name,email,code,sms,error,missing,wait,send,verify,demo,fa,ui,back:()=>{step.value=1;error.value=''}};
  }}
</script>

<template>
  <div class="auth authx"><router-link class="brand" to="/welcome"><logo></logo><h1>پرتوراه</h1><small>{{mode==='login'?'ورود به حساب':'ساخت حساب جدید'}}</small></router-link>
    <p class="hint">نسخهٔ نمایشی: ورود و ثبت‌نام واقعی نیست و اطلاعات فقط روی همین دستگاه می‌ماند.</p>
    <p v-if="ui.expired" class="error">نشست شما تمام شد. دوباره وارد شوید تا به همان صفحه برگردید.</p>
    <div class="card">
    <form v-if="step===1" @submit.prevent="send" novalidate>
      <label v-if="mode==='register'" class="field">نام نمایشی<input v-model="name" autocomplete="name" maxlength="40"></label>
      <label class="field">شمارهٔ موبایل<input v-model="phone" type="tel" inputmode="numeric" dir="ltr" autocomplete="tel" placeholder="09xxxxxxxxx" maxlength="11" :aria-invalid="error?'true':null" aria-describedby="auth-err"></label>
      <label v-if="mode==='register'" class="field">ایمیل (اختیاری)<input v-model="email" type="email" dir="ltr" autocomplete="email"></label>
      <p v-if="error" id="auth-err" class="error" role="alert">{{error}}</p>
      <router-link v-if="missing" class="btn ghost" to="/register">رفتن به ثبت‌نام</router-link>
      <button class="btn">دریافت کد</button></form>
    <form v-else @submit.prevent="verify" novalidate>
      <p class="sms">نسخهٔ نمونه پیامک ندارد. کد شما: <b dir="ltr">{{sms}}</b></p>
      <label class="field">کد تأیید<input v-model="code" inputmode="numeric" dir="ltr" autocomplete="one-time-code" maxlength="6" class="otp" :aria-invalid="error?'true':null" aria-describedby="auth-err"></label>
      <p v-if="error" id="auth-err" class="error" role="alert">{{error}}</p>
      <button class="btn">تأیید و ورود</button>
      <button type="button" class="btn ghost" :disabled="wait>0" @click="send">ارسال دوبارهٔ کد<span v-if="wait>0"> ({{fa(wait)}})</span></button>
      <button type="button" class="link" @click="back">تغییر شماره</button></form></div>
    <router-link v-if="mode==='login'" class="link" to="/register">حساب ندارید؟ ثبت‌نام کنید</router-link>
    <router-link v-else class="link" to="/login">حساب دارید؟ وارد شوید</router-link>
    <div v-if="mode==='login'&&step===1" class="chips center"><button class="chip" type="button" :disabled="busy" @click="demo">{{busy?'در حال آماده‌سازی…':'ادامه به‌عنوان کاربر آزمایشی'}}</button></div>
    <router-link class="link" to="/">معرفی پرتوراه</router-link></div>
</template>
