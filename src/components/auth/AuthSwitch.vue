<script>
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../../services/auth.js'
import { logError } from '../../services/logs.js'
import { ui, touch } from '../../composables/useUi.js'
import { useAuthFlow } from '../../composables/useAuthFlow.js'
import { fa } from '../../utils/date.js'
import Logo from '../common/AppLogo.vue'
import SolarLoader from '../common/SolarLoader.vue'
import PublicHeader from '../public/PublicHeader.vue'
import PublicFooter from '../public/PublicFooter.vue'
import '../../assets/landing.css'
import '../../assets/public.css'
import '../../assets/auth.css'

/* ورود و ثبت‌نام در یک کارت لغزان. مسیرهای /welcome و /login حالت ورود و /register حالت ثبت‌نام است؛
   جابه‌جایی بین دو حالت صفحه را دوباره نمی‌سازد، فقط آدرس را هماهنگ می‌کند. */
export default {components:{Logo,SolarLoader,PublicHeader,PublicFooter},
  setup(){
    const route=useRoute(),router=useRouter();
    const isUp=ref(route.path==='/register');
    watch(()=>route.path,p=>{if(p==='/register')isUp.value=true;else if(p==='/login'||p==='/welcome')isUp.value=false});
    const login=reactive(useAuthFlow('login')),reg=reactive(useAuthFlow('register'));
    const demoError=ref(''),entering=ref(''),pause=ms=>new Promise(r=>setTimeout(r,ms));
    const go=mode=>{isUp.value=mode==='register';router.replace(isUp.value?'/register':'/login')};
    /* پس از ورود موفق، لودر با لوگو کوتاه نمایش داده می‌شود و بعد وارد برنامه می‌شویم */
    const enter=async text=>{
      entering.value=text;
      await pause(1100);
      ui.expired=false;touch();
      const to=String(route.query.redirect||'');
      await router.replace(to.startsWith('/')&&!to.startsWith('//')?to:'/dashboard');
    };
    const finish=flow=>{if(flow.verify())enter('ورود انجام شد. در حال آماده‌سازی…')};
    const demo=()=>{
      if(entering.value)return;
      demoError.value='';
      try{auth.startDemo()}catch(e){demoError.value=e.message||'ورود آزمایشی انجام نشد.';logError(e||{});return}
      enter('در حال آماده‌سازی فضای آزمایشی…');
    };
    return{isUp,login,reg,go,finish,demo,demoError,entering,ui,fa};
  }}
</script>

<template>
  <div class="lp as-page">
    <public-header></public-header>
    <main class="as-main">
    <p v-if="ui.expired" class="as-expired" role="alert">نشست شما تمام شد. دوباره وارد شوید تا به همان صفحه برگردید.</p>
    <div class="as-card" :class="{up:isUp}">
      <router-link class="as-back" to="/" aria-label="بازگشت به صفحهٔ اصلی"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></router-link>
      <div class="as-forms"><div class="as-sign">

        <form class="as-form in" :inert="isUp?'':null" :aria-hidden="isUp?'true':null" novalidate @submit.prevent="login.step===1?login.send():finish(login)">
          <h2 class="as-title">ورود به حساب</h2>
          <template v-if="login.step===1">
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v18H7zM11 18h2"/></svg></i><input v-model="login.phone" type="tel" inputmode="numeric" dir="ltr" autocomplete="tel" placeholder="شمارهٔ موبایل  ۰۹۱۲۳۴۵۶۷۸۹" maxlength="11" aria-label="شمارهٔ موبایل" :aria-invalid="login.error?'true':null"></label>
          </template>
          <template v-else>
            <p class="as-sms">نسخهٔ نمونه پیامک ندارد. کد شما: <b dir="ltr">{{login.sms}}</b></p>
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 7a4 4 0 1 0-3.5 4L4 18.5V21h3v-2h2v-2h2l1.5-1.5A4 4 0 0 0 15 7z"/></svg></i><input v-model="login.code" inputmode="numeric" dir="ltr" autocomplete="one-time-code" class="as-otp" placeholder="کد تأیید" maxlength="6" aria-label="کد تأیید" :aria-invalid="login.error?'true':null"></label>
          </template>
          <p v-if="login.error" class="as-err" role="alert">{{login.error}}</p>
          <button v-if="login.missing" class="as-link" type="button" @click="go('register')">این شماره ثبت نشده؛ رفتن به ثبت‌نام</button>
          <button class="as-btn" type="submit">{{login.step===1?'دریافت کد':'ورود'}}</button>
          <button v-if="login.step===2" class="as-link" type="button" @click="login.back()">{{login.wait>0?'ویرایش شماره ('+fa(login.wait)+' ثانیه تا کد جدید)':'ویرایش شماره یا دریافت کد جدید'}}</button>
          <span class="as-or">یا</span>
          <button class="as-btn ghost" type="button" :disabled="!!entering" @click="demo">ادامه به‌عنوان کاربر آزمایشی</button>
          <p v-if="demoError" class="as-err" role="alert">{{demoError}}</p>
          <small class="as-fine">نسخهٔ نمایشی؛ ورود واقعی نیست و اطلاعات فقط روی همین دستگاه می‌ماند.</small>
          <p class="as-swap">حساب نداری؟ <button class="as-link" type="button" @click="go('register')">ساخت حساب</button></p>
        </form>

        <form class="as-form up" :inert="isUp?null:''" :aria-hidden="isUp?null:'true'" novalidate @submit.prevent="reg.step===1?reg.send():finish(reg)">
          <h2 class="as-title">ساخت حساب جدید</h2>
          <template v-if="reg.step===1">
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></i><input v-model="reg.name" autocomplete="name" maxlength="40" placeholder="نام نمایشی" aria-label="نام نمایشی"></label>
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v18H7zM11 18h2"/></svg></i><input v-model="reg.phone" type="tel" inputmode="numeric" dir="ltr" autocomplete="tel" placeholder="شمارهٔ موبایل  ۰۹۱۲۳۴۵۶۷۸۹" maxlength="11" aria-label="شمارهٔ موبایل"></label>
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></i><input v-model="reg.email" type="email" dir="ltr" autocomplete="email" placeholder="ایمیل (اختیاری)" aria-label="ایمیل"></label>
          </template>
          <template v-else>
            <p class="as-sms">نسخهٔ نمونه پیامک ندارد. کد شما: <b dir="ltr">{{reg.sms}}</b></p>
            <label class="as-field"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 7a4 4 0 1 0-3.5 4L4 18.5V21h3v-2h2v-2h2l1.5-1.5A4 4 0 0 0 15 7z"/></svg></i><input v-model="reg.code" inputmode="numeric" dir="ltr" autocomplete="one-time-code" class="as-otp" placeholder="کد تأیید" maxlength="6" aria-label="کد تأیید"></label>
          </template>
          <p v-if="reg.error" class="as-err" role="alert">{{reg.error}}</p>
          <button class="as-btn" type="submit">{{reg.step===1?'دریافت کد':'ساخت حساب'}}</button>
          <button v-if="reg.step===2" class="as-link" type="button" @click="reg.back()">ویرایش اطلاعات</button>
          <span class="as-or">یا</span>
          <button class="as-btn ghost" type="button" :disabled="!!entering" @click="demo">ادامه به‌عنوان کاربر آزمایشی</button>
          <small class="as-fine">نسخهٔ نمایشی؛ ثبت‌نام واقعی نیست و اطلاعات فقط روی همین دستگاه می‌ماند.</small>
          <p class="as-swap">قبلاً ثبت‌نام کرده‌ای؟ <button class="as-link" type="button" @click="go('login')">ورود</button></p>
        </form>

      </div></div>

      <div class="as-panels">
        <div class="as-panel l"><div class="content"><span class="as-logo"><logo></logo></span><h3>تازه آمده‌ای؟</h3><p>حساب بساز تا تحصیل، کار و زندگی‌ات را در یک مسیر هماهنگ ببینی.</p><button type="button" class="as-btn dark" @click="go('register')">ساخت حساب</button></div></div>
        <div class="as-panel r"><div class="content"><span class="as-logo"><logo></logo></span><h3>قبلاً آمده‌ای؟</h3><p>خوش برگشتی. وارد شو و از همان‌جا که بودی ادامه بده.</p><button type="button" class="as-btn dark" @click="go('login')">ورود</button></div></div>
      </div>
    </div>

    </main>
    <public-footer></public-footer>
    <div v-if="entering" class="as-enter" role="status" aria-live="polite"><solar-loader :size="150"></solar-loader><p>{{entering}}</p></div>
  </div>
</template>
