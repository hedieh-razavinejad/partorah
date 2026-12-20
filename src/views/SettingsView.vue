<script>
import { ref, reactive, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fa, latin } from '../utils/date.js'
import { settingsRepository } from '../services/repositories/index.js'
import { auth } from '../services/auth.js'
import { ui, touch, toast, attempt, closeSheet } from '../composables/useUi.js'
import { me, settings } from '../composables/useData.js'
import { HOME } from '../constants/siteContent.js'
import PageHead from '../components/common/PageHead.vue'
import Icon from '../components/common/AppIcon.vue'

/* تنظیمات: کارت کاربر ← ترجیحات ← راهنما و اطلاعات (آکاردئون) ← وضعیت داده ← حساب (خروج و حذف).
   شمارهٔ موبایل فقط در پروفایل مدیریت می‌شود. */
export default {components:{PageHead,Icon},
  setup(){
    const router=useRouter(),route=useRoute(),dev=import.meta.env.DEV;
    const s=reactive({...settings()});
    const code=ref(''),sent=ref(''),asking=ref(false),error=ref('');
    const submit=async()=>{if(!(s.dueDays>=1&&s.dueDays<=30)){error.value='عددی بین ۱ تا ۳۰ وارد کنید.';return}error.value='';await attempt(()=>settingsRepository.update({timezone:s.timezone,weekStart:s.weekStart,dueDays:s.dueDays,calendarView:s.calendarView}),'تنظیمات ذخیره شد')};
    const logout=()=>{closeSheet();auth.logout();router.replace('/login');touch()};
    const startDelete=()=>{error.value='';code.value='';sent.value=String(Math.floor(100000+Math.random()*900000));asking.value=true};
    const confirmDelete=()=>{
      if(latin(code.value).trim()!==sent.value){error.value='کد تأیید اشتباه است.';return}
      try{auth.deleteAccount();router.replace('/login');touch();toast('حساب نمایشی حذف شد')}catch(e){error.value=e.message||'انجام نشد.'}
    };
    const expire=()=>{const to=route.fullPath;ui.expired=true;auth.logout();closeSheet();router.replace({path:'/login',query:{redirect:to}});touch()};
    return{s,code,sent,asking,error,submit,logout,startDelete,confirmDelete,expire,dev,me:computed(me),fa,HOME};
  }}
</script>

<template>
  <div class="stack setpage"><page-head title="تنظیمات" back="/dashboard"></page-head>
    <router-link class="card setuser" to="/profile"><span class="avatar"><img v-if="me.avatar" :src="me.avatar" alt=""><icon v-else n="personal"></icon></span><span class="grow"><b>{{me.name}}</b><small dir="ltr">{{fa(me.phone)}}</small></span><icon n="fwd"></icon></router-link>

    <section class="setgrp"><h3>ترجیحات</h3>
      <form class="card" @submit.prevent="submit">
        <label class="field">منطقهٔ زمانی<select v-model="s.timezone"><option value="Asia/Tehran">Asia/Tehran</option><option value="UTC">UTC</option></select></label>
        <label class="field">شروع هفته<select v-model.number="s.weekStart"><option :value="0">شنبه</option><option :value="1">یکشنبه</option><option :value="2">دوشنبه</option></select></label>
        <label class="field">«نزدیک به موعد» (روز)<input type="number" v-model.number="s.dueDays" min="1" max="30"></label>
        <label class="field">نمای پیش‌فرض تقویم<select v-model="s.calendarView"><option value="day">روزانه</option><option value="week">هفتگی</option><option value="month">ماهانه</option></select></label>
        <p class="hint">فعلاً تاریخ و ساعت‌ها بر اساس ساعت دستگاه شما محاسبه می‌شوند.</p>
        <button class="btn">ذخیره</button></form></section>

    <section class="setgrp"><h3>راهنما و اطلاعات</h3>
      <div class="card acc">
        <details><summary>درباره پرتوراه</summary><p>{{HOME.about.paras[1]}}</p></details>
        <details><summary>راهنمای استفاده</summary><ol><li v-for="x in HOME.guide.steps" :key="x.h"><b>{{x.h}}:</b> {{x.p}}</li></ol></details>
        <details><summary>ارتباط با ما</summary><p>{{HOME.contact.text}}</p><router-link class="link" to="/#contact">دیدن راه‌های ارتباطی</router-link></details>
      </div></section>

    <section class="setgrp"><h3>وضعیت داده‌ها</h3><div class="card"><p>این نسخه نمایشی است و به سرور وصل نیست. اطلاعات فقط در حافظهٔ همین مرورگر ذخیره می‌شود و با پاک‌کردن اطلاعات مرورگر از بین می‌رود.</p></div></section>

    <section class="setgrp"><h3>حساب</h3>
      <div class="card rows"><button type="button" class="rowbtn" @click="logout"><icon n="exit"></icon>خروج از حساب</button>
        <button type="button" class="rowbtn red" @click="startDelete"><icon n="trash"></icon>حذف حساب (نمایشی)</button></div></section>

    <section v-if="asking" class="card"><h3>تأیید حذف حساب</h3><p>همهٔ اطلاعات این حساب نمایشی از همین مرورگر پاک می‌شود و برنمی‌گردد.</p><p class="sms">پیامکی ارسال نمی‌شود؛ کد آزمایشی: <b dir="ltr">{{sent}}</b></p><label class="field">کد تأیید<input v-model="code" inputmode="numeric" dir="ltr" maxlength="6"></label><button class="btn red" @click="confirmDelete">تأیید حذف همیشگی</button><button class="link" @click="asking=false">انصراف</button></section>
    <p v-if="error" class="error">{{error}}</p>
    <button v-if="dev" class="link" @click="expire">آزمایش (فقط توسعه): انقضای نشست</button></div>
</template>
