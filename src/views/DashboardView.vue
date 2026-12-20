<script>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DAY_NAMES, pad, addDays, weekIndex, todayIso, jParts, fa, J } from '../utils/date.js'
import { occasionOf, quoteOfDay } from '../constants/content.js'
import { dueSoon } from '../services/plan.js'
import { areaProgress } from '../services/progress.js'
import { ui, openItem } from '../composables/useUi.js'
import { rows, me, plan } from '../composables/useData.js'
import Icon from '../components/common/AppIcon.vue'

/* --- خانه (طبق دست‌نویس + CR-03) --- */

export default {components:{Icon},
  setup(){
    const t=todayIso(),router=useRouter();
    const user=computed(me);
    const today=computed(()=>plan(t,t));
    const rank={high:0,mid:1,low:2,'':1};
    const top=computed(()=>{ui.rev;const map=new Map();[...today.value,...dueSoon()].filter(i=>!i.done).forEach(i=>map.set(i.key,i));return[...map.values()].sort((a,b)=>rank[a.priority]-rank[b.priority]||a.date.localeCompare(b.date)).slice(0,3)});
    const near=computed(()=>{ui.rev;return dueSoon().filter(i=>i.date>t).slice(0,3)});
    const reminders=computed(()=>{
      const late=plan(addDays(t,-30),addDays(t,-1)).filter(i=>['assignment','project','task'].includes(i.type)&&!i.done).map(i=>({...i,why:'از موعد گذشته'}));
      const soon=plan(t,addDays(t,14)).filter(i=>(i.type==='exam'||i.priority==='high')&&!i.done).map(i=>({...i,why:J.short(i.date)}));
      return[...late,...soon].slice(0,4);
    });
    /* فرمول پیشرفت حوزه‌ها: services/progress.js */
    const areas=computed(()=>{ui.rev;return[
      {key:'work',name:'کاری',icon:'work',...areaProgress('work')},
      {key:'academic',name:'تحصیلی',icon:'academic',...areaProgress('academic')},
      {key:'personal',name:'شخصی',icon:'personal',...areaProgress('personal')}]});
    const isNew=computed(()=>['courses','assignments','tasks','events','projects'].every(x=>!rows(x).length));
    const p=jParts(t);
    return{t,user,today,top,near,reminders,areas,isNew,openItem,fa,J,quote:quoteOfDay(t),occasion:occasionOf(t),
      date:fa(p.y+'/'+pad(p.m)+'/'+pad(p.d)),weekday:DAY_NAMES[weekIndex(t)],add:()=>ui.sheet={kind:'add',n:Date.now()},go:x=>router.push(x)};
  }}
</script>

<template>
  <div class="stack home">
    <section class="greet">
      <button class="avatar" aria-label="پروفایل" @click="go('/profile')"><img v-if="user.avatar" :src="user.avatar" alt=""><icon v-else n="personal"></icon></button>
      <div class="grow"><h1>{{user.name}}</h1><p>{{quote}}</p></div>
      <div class="date"><b>{{weekday}}</b><span>{{date}}</span></div></section>
    <div class="line"><h3>حوزه‌های من</h3><router-link class="link" to="/areas">همهٔ حوزه‌ها ←</router-link></div>
    <div class="areas"><router-link v-for="a in areas" :key="a.key" :to="'/'+a.key" class="area" :class="a.key"><i class="ai"><icon :n="a.icon"></icon></i><b>{{a.name}}</b><span class="bar"><i :style="{width:a.pct+'%'}"></i></span><div class="am"><strong v-if="a.total">{{fa(a.pct)}}٪</strong><small>{{a.total?fa(a.open)+' باز':'کاری نیست'}}</small><em class="arr"><icon n="arrow"></icon></em></div></router-link></div>
    <div v-if="isNew" class="card"><b>از اینجا شروع کنید</b><p>با دکمهٔ + اولین درس، وظیفه یا کار شخصی را ثبت کنید.</p><button class="btn" @click="add">افزودن اولین مورد</button></div>
    <section class="card todaycal"><div class="line"><h3>تقویم امروز</h3><small v-if="occasion">{{occasion.title}}</small></div>
      <button v-for="i in today.slice(0,5)" :key="i.key" class="agenda" :class="i.domain" @click="openItem(i)"><span>{{i.start?fa(i.start):'تمام روز'}}</span><b>{{i.title}}</b></button>
      <p v-if="!today.length">امروز برنامه‌ای ندارید.</p>
      <div class="line"><router-link class="link" to="/plan?tab=today">همهٔ برنامهٔ امروز</router-link><router-link class="go" to="/calendar" aria-label="رفتن به تقویم">←</router-link></div></section>
    <div class="duo">
      <section class="card gold"><h3>۳ کار مهم امروز</h3>
        <button v-for="(i,n) in top" :key="i.key" class="mini-row" @click="openItem(i)"><em>{{fa(n+1)}}</em><span>{{i.title}}</span></button><p v-if="!top.length">کار مهمی ندارید.</p></section>
      <section class="card"><h3>کارهای نزدیک</h3>
        <button v-for="i in near" :key="i.key" class="mini-row" @click="openItem(i)"><span>{{i.title}}<small>{{J.short(i.date)}}</small></span></button><p v-if="!near.length">موعد نزدیکی ندارید.</p></section></div>
    <section class="remind"><div class="line"><h3>یادآوری‌های مهم</h3><icon n="bell"></icon></div>
      <button v-for="i in reminders" :key="i.key" @click="openItem(i)"><span>{{i.title}}</span><small>{{i.why}}</small></button><p v-if="!reminders.length">چیزی برای یادآوری نیست.</p></section>
    <p class="hint">نسخهٔ نمایشی: اطلاعات فقط روی همین دستگاه ذخیره می‌شود و به سرور وصل نیست.</p></div>
</template>
