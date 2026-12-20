<script>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Logo from '../common/AppLogo.vue'
import { NAV } from '../../constants/siteContent.js'

/* هدر عمومی: بالای صفحه شفاف، پس از اسکرول نیمه‌شفاف با تار؛ در موبایل کشوی منو از سمت چپ باز می‌شود */
export default {components:{Logo},
  setup(){
    const route=useRoute(),open=ref(false),solid=ref(false),burger=ref(null),nav=ref(null),spy=ref('home');
    let raf=0;
    const close=back=>{if(!open.value)return;open.value=false;if(back&&burger.value)burger.value.focus()};
    const onKey=e=>{if(e.key==='Escape')close(true)};
    /* بخش فعال منو: آخرین بخشی که بالای صفحه از خط ۱۴۰ پیکسلی گذشته است */
    const onScroll=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;solid.value=window.scrollY>24;
      if(route.path!=='/')return;let cur='home';
      for(const l of NAV){const el=document.getElementById(l.id);if(el&&el.getBoundingClientRect().top<=140)cur=l.id}
      spy.value=cur})};
    const isOn=l=>route.path==='/'&&spy.value===l.id;
    watch(()=>route.fullPath,async()=>{await nextTick();onScroll()});
    watch(open,async v=>{document.documentElement.classList.toggle('lp-lock',v);if(v){await nextTick();const a=nav.value&&nav.value.querySelector('a');if(a)a.focus()}});
    watch(()=>route.fullPath,()=>close(false));
    onMounted(()=>{document.addEventListener('keydown',onKey);window.addEventListener('scroll',onScroll,{passive:true});onScroll()});
    onUnmounted(()=>{document.removeEventListener('keydown',onKey);window.removeEventListener('scroll',onScroll);document.documentElement.classList.remove('lp-lock');if(raf)cancelAnimationFrame(raf)});
    return{NAV,open,solid,burger,nav,close,isOn};
  }}
</script>

<template>
  <header class="lp-head" :class="{solid}">
    <div class="lp-wrap lp-headin">
      <router-link class="lp-brand" to="/" aria-label="پرتوراه، صفحهٔ اصلی"><logo></logo><span>پرتوراه</span></router-link>
      <nav id="lp-nav" ref="nav" class="lp-nav" :class="{open}" aria-label="منوی اصلی">
        <div class="lp-drawhead"><span class="lp-brand"><logo></logo><span>پرتوراه</span></span><button class="lp-x" type="button" aria-label="بستن منو" @click="close(true)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <router-link v-for="l in NAV" :key="l.to" :to="l.to" :class="{on:isOn(l)}" :aria-current="isOn(l)?'location':null" @click="close(false)">{{l.label}}</router-link>
        <div class="lp-navact"><router-link class="lp-btn gold" to="/welcome" @click="close(false)">شروع مسیر</router-link><router-link class="lp-btn ghost" to="/login" @click="close(false)">ورود</router-link><router-link class="lp-btn ghost" to="/register" @click="close(false)">ثبت‌نام</router-link></div>
      </nav>
      <div class="lp-actions"><router-link class="lp-login" to="/login">ورود</router-link><router-link class="lp-btn gold sm" to="/register">ثبت‌نام</router-link></div>
      <button ref="burger" class="lp-burger" type="button" :aria-expanded="open?'true':'false'" aria-controls="lp-nav" aria-label="باز کردن منو" @click="open=!open"><i></i><i></i><i></i></button>
      <div class="lp-scrim" :class="{open}" @click="close(true)"></div>
    </div>
  </header>
</template>
