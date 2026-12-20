<script>
import PublicLayout from '../components/public/PublicLayout.vue'
import { vReveal } from '../composables/useReveal.js'
import { DIMENSIONS, PATHS_PAGE } from '../constants/siteContent.js'

export default {components:{PublicLayout},directives:{reveal:vReveal},setup:()=>({DIMENSIONS,PATHS_PAGE})}
</script>

<template>
  <public-layout>
    <section class="lp-pagehead"><div class="lp-wrap"><p class="lp-eyebrow">مسیرهای زندگی</p><h1>سه مسیر، یک تصویر</h1><p class="lp-lead">{{PATHS_PAGE.intro}}</p></div></section>
    <div class="lp-wrap lp-article">
      <section v-for="(d,i) in DIMENSIONS" :key="d.key" v-reveal="i*60" class="lp-ib lp-pathrow" :class="'c-'+d.color"><h2><span class="lp-pill">{{d.name}}</span></h2><p>{{d.text}}</p><ul><li v-for="t in d.items" :key="t">{{t}}</li></ul></section>
      <section v-reveal class="lp-ib"><h2>{{PATHS_PAGE.relation.h}}</h2><p>{{PATHS_PAGE.relation.p}}</p></section>
      <div class="lp-cta"><router-link class="lp-btn gold" to="/welcome">شروع کن</router-link><router-link class="lp-btn ghost" to="/guide">راهنما</router-link></div>
    </div>
  </public-layout>
</template>
