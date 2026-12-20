<script>
import { ref, computed } from 'vue'
import { fa, latin } from '../utils/date.js'
import { getCurrentUser, updateProfile, isPhoneTaken } from '../services/userService.js'
import { auth } from '../services/auth.js'
import { attempt, touch, toast } from '../composables/useUi.js'
import { me } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'
import Icon from '../components/common/AppIcon.vue'

/* پروفایل: «اطلاعات شخصی» (نام، ایمیل، تصویر) جدا از «اطلاعات حساب» (شمارهٔ موبایل و تغییر آن). تنظیمات سلیقه‌ای در صفحهٔ تنظیمات است. */
export default {components:{PageHead,Icon},
  setup(){
    const u=getCurrentUser()||{};
    const name=ref(u.name),email=ref(u.email),avatar=ref(u.avatar||''),error=ref('');
    const pick=ev=>{const f=ev.target.files[0];if(!f)return;if(!/^image\//.test(f.type)||f.size>1024*1024){error.value='تصویر باید کمتر از ۱ مگابایت باشد.';return}const r=new FileReader();r.onload=()=>{avatar.value=r.result};r.readAsDataURL(f)};
    const submit=async()=>{if(!name.value.trim()){error.value='نام نمایشی را وارد کنید.';return}error.value='';await attempt(()=>updateProfile({name:name.value,email:email.value,avatar:avatar.value}),'ذخیره شد')};

    /* تغییر شماره با کد تأیید نمایشی؛ پیامکی ارسال نمی‌شود */
    const newPhone=ref(''),code=ref(''),sent=ref(''),step=ref(0),perr=ref('');
    const startPhone=()=>{const p=latin(newPhone.value).trim();if(!/^09\d{9}$/.test(p)||isPhoneTaken(p)){perr.value='شماره معتبر نیست یا قبلاً ثبت شده است.';return}perr.value='';code.value='';sent.value=String(Math.floor(100000+Math.random()*900000));step.value=1};
    const confirmPhone=()=>{if(latin(code.value).trim()!==sent.value){perr.value='کد تأیید اشتباه است.';return}
      try{auth.changePhone(latin(newPhone.value).trim());step.value=0;newPhone.value='';perr.value='';touch();toast('شماره تغییر کرد')}catch(e){perr.value=e.message||'انجام نشد.'}};
    return{name,email,avatar,error,pick,submit,fa,me:computed(me),newPhone,code,sent,step,perr,startPhone,confirmPhone};
  }}
</script>

<template>
  <div class="stack setpage"><page-head title="پروفایل" back="/dashboard"></page-head>
    <form class="card" @submit.prevent="submit">
      <div class="proh"><div class="avatar big"><img v-if="avatar" :src="avatar" alt="تصویر پروفایل"><icon v-else n="personal"></icon></div><label class="link">تغییر تصویر<input class="sr" type="file" accept="image/*" @change="pick"></label></div>
      <h3 class="setgh">اطلاعات شخصی</h3>
      <label class="field">نام نمایشی<input v-model="name" maxlength="40"></label>
      <label class="field">ایمیل (اختیاری)<input v-model="email" type="email" dir="ltr"></label>
      <p v-if="error" class="error">{{error}}</p><button class="btn">ذخیره</button>
    </form>
    <section class="card"><h3 class="setgh">اطلاعات حساب</h3>
      <p class="rowv"><small>شمارهٔ موبایل</small><b dir="ltr">{{fa(me.phone)}}</b></p>
      <template v-if="step===0"><label class="field">شمارهٔ جدید<input v-model="newPhone" type="tel" dir="ltr" inputmode="numeric" maxlength="11" placeholder="۰۹۱۲۳۴۵۶۷۸۹"></label><button class="btn ghost" type="button" @click="startPhone">دریافت کد</button></template>
      <template v-else><p class="sms">پیامکی ارسال نمی‌شود؛ کد آزمایشی: <b dir="ltr">{{sent}}</b></p><label class="field">کد تأیید<input v-model="code" inputmode="numeric" dir="ltr" maxlength="6"></label><button class="btn" type="button" @click="confirmPhone">تأیید شمارهٔ جدید</button><button class="link" type="button" @click="step=0">انصراف</button></template>
      <p v-if="perr" class="error">{{perr}}</p>
    </section>
  </div>
</template>
