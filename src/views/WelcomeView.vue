<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Logo from '../components/common/AppLogo.vue'
import { auth } from '../services/auth.js'
import { logError } from '../services/logs.js'
import { ui, touch } from '../composables/useUi.js'
import '../assets/landing.css'
import '../assets/public.css'

export default {components:{Logo},
  setup(){
    const router=useRouter(),busy=ref(false),error=ref('');
    const demo=async()=>{
      if(busy.value)return;
      busy.value=true;error.value='';
      try{auth.startDemo();ui.expired=false;touch();await router.replace('/dashboard')}
      catch(e){error.value=(e&&e.message)||'ورود آزمایشی انجام نشد.';logError(e||{})}
      finally{busy.value=false}
    };
    return{busy,error,demo};
  }}
</script>

<template>
  <div class="lp lp-welcome">
    <div class="lp-wrap lp-wgrid">
      <router-link class="lp-brand" to="/"><logo></logo><span>پرتوراه</span></router-link>
      <div class="lp-wtext">
        <h1>به پرتوراه خوش آمدی</h1>
        <p class="lp-lead">برای شروع، مسیر خودت را انتخاب کن.</p>
        <p v-if="error" class="lp-err" role="alert">{{error}}</p>
        <div class="lp-wactions">
          <router-link class="lp-act" to="/login"><b>ورود به حساب کاربری</b><small>با شمارهٔ موبایل و کد تأیید</small></router-link>
          <router-link class="lp-act" to="/register"><b>ایجاد حساب کاربری</b><small>ساخت یک حساب تازه</small></router-link>
          <button class="lp-act demo" type="button" :disabled="busy" :aria-busy="busy?'true':'false'" @click="demo"><b>{{busy?'در حال آماده‌سازی…':'ادامه به‌عنوان کاربر آزمایشی'}}</b><small>با داده‌های نمونه؛ بدون نیاز به ثبت‌نام</small></button>
        </div>
        <small class="lp-fine">نسخهٔ نمایشی: ورود و ثبت‌نام واقعی نیست و اطلاعات فقط روی همین دستگاه می‌ماند. حالت آزمایشی از داده‌های حساب‌های دیگر جداست.</small>
      </div>
    </div>
  </div>
</template>
