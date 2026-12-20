<script>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../services/auth.js'
import { touch, closeSheet } from '../composables/useUi.js'
import { me } from '../composables/useData.js'
import Icon from '../components/common/AppIcon.vue'
import Logo from '../components/common/AppLogo.vue'

export default {
  components: { Icon, Logo },
  setup() {
    const route=useRoute(),router=useRouter(),drawer=ref(false);
    watch(()=>route.fullPath,()=>drawer.value=false);
    /* وقتی منو باز است صفحهٔ زیرش اسکرول نمی‌خورد؛ Escape آن را می‌بندد */
    watch(drawer,v=>document.documentElement.classList.toggle('locked',v));
    const esc=e=>{if(e.key==='Escape')drawer.value=false};
    onMounted(()=>window.addEventListener('keydown',esc));
    onUnmounted(()=>window.removeEventListener('keydown',esc));
    /* کشیدن انگشت به راست، منو را جمع می‌کند */
    let x0=null,y0=null;
    const down=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY};
    const up=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)drawer.value=dx<0};
    onUnmounted(()=>document.documentElement.classList.remove('locked'));
    const isOn=to=>to.includes('?')?route.path==='/plan'&&(route.query.tab||'today')===to.split('tab=')[1]:route.fullPath===to;
    const groups=[
      {title:'',links:[['/dashboard','خانه','home'],['/notes','بارش فکری','bulb']]},
      {title:'برنامه من',links:[['/plan?tab=today','امروز','today'],['/plan?tab=week','هفته','repeat'],['/plan?tab=month','ماه','grid'],['/plan?tab=due','نزدیک موعد','bell']]},
      {title:'حوزه‌ها',links:[['/areas','همهٔ حوزه‌ها','folder'],['/academic','تحصیلی','academic'],['/work','کاری و مهارتی','work'],['/personal','شخصی','personal']]},
      {title:'حساب و تنظیمات',links:[['/profile','پروفایل','personal'],['/settings','تنظیمات','settings'],['/menu','جست‌وجو','search']]}];
    const later=[['عادت‌ها','repeat'],['اهداف','target'],['گزارش‌ها','chart'],['برنامه‌ریزی و پرونده‌ها','folder'],['چرخهٔ زندگی','wheel']];
    const user=computed(me);
    const logout=()=>{drawer.value=false;closeSheet();auth.logout();router.replace('/login');touch()};
    return{drawer,down,up,groups,later,isOn,user,logout};
  }
}
</script>

<template>
  <div class="scrim" :class="{on:drawer}" @click="drawer=false"></div>
      <aside class="drawer" :class="{open:drawer}" aria-label="منوی اصلی" @touchstart.passive="down($event)" @touchend="up($event)">
        <button class="handle" :aria-label="drawer?'بستن منو':'باز کردن منو'" :aria-expanded="drawer?'true':'false'" @click="drawer=!drawer">
          <svg class="tab" viewBox="0 0 30 64" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0C30 12 0 8 0 22V42C0 56 30 52 30 64Z"></path></svg><span class="bars"><i></i><i></i><i></i></span></button>
        <div class="panel"><div class="dhead"><logo></logo><div class="grow"><b>پرتوراه</b><small>{{user.name}}</small></div></div>
        <div class="dbody">
        <section v-for="g in groups" :key="g.title"><h4 v-if="g.title">{{g.title}}</h4>
          <router-link v-for="l in g.links" :key="l[0]+l[1]" :to="l[0]" :class="{on:isOn(l[0])}" @click="drawer=false"><icon :n="l[2]"></icon><span>{{l[1]}}</span></router-link></section>
        <section><h4>نسخهٔ ۲ (به‌زودی)</h4><button v-for="l in later" :key="l[0]" disabled><icon :n="l[1]"></icon><span>{{l[0]}}</span><em>V2</em></button></section>
        <section><router-link v-if="user.role==='admin'" to="/internal/product"><icon n="grid"></icon><span>مدیریت محصول</span></router-link><button @click="logout"><icon n="exit"></icon><span>خروج</span></button></section></div></div></aside>
</template>
