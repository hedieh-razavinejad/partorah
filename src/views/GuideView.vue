<script>
import PublicLayout from '../components/public/PublicLayout.vue'
import { vReveal } from '../composables/useReveal.js'
import { GUIDE, GUIDE_NOTE } from '../constants/siteContent.js'

export default {components:{PublicLayout},directives:{reveal:vReveal},setup:()=>({GUIDE,GUIDE_NOTE})}
</script>

<template>
  <public-layout>
    <section class="lp-pagehead"><div class="lp-wrap"><p class="lp-eyebrow">راهنما</p><h1>از ورود تا برنامهٔ روزانه</h1><p class="lp-lead">چهار قدم برای شروع.</p></div></section>
    <div class="lp-wrap lp-article">
      <ol class="lp-guide"><li v-for="(g,i) in GUIDE" :key="g.h" v-reveal="i*60"><i>{{i+1}}</i><div><h2>{{g.h}}</h2><p>{{g.p}}</p></div></li></ol>
      <p class="lp-note">{{GUIDE_NOTE}}</p>
      <div class="lp-cta"><router-link class="lp-btn gold" to="/welcome">شروع کن</router-link></div>
    </div>
  </public-layout>
</template>
