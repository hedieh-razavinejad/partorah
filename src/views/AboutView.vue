<script>
import PublicLayout from '../components/public/PublicLayout.vue'
import { vReveal } from '../composables/useReveal.js'
import { ABOUT } from '../constants/siteContent.js'

export default {components:{PublicLayout},directives:{reveal:vReveal},setup:()=>({ABOUT})}
</script>

<template>
  <public-layout>
    <section class="lp-pagehead"><div class="lp-wrap"><p class="lp-eyebrow">درباره ما</p><h1>نوری بر سر راهِ زندگی</h1><p class="lp-lead">چرا پرتوراه ساخته شد و به چه چیزی باور دارد.</p></div></section>
    <div class="lp-wrap lp-article">
      <section v-for="(b,i) in ABOUT" :key="b.h" v-reveal="i*60" class="lp-ib"><h2>{{b.h}}</h2><p>{{b.p}}</p></section>
      <div class="lp-cta"><router-link class="lp-btn gold" to="/welcome">شروع کن</router-link><router-link class="lp-btn ghost" to="/paths">مسیرهای زندگی</router-link></div>
    </div>
  </public-layout>
</template>
