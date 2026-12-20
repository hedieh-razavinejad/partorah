<script>
import { computed } from 'vue'
import PublicLayout from '../components/public/PublicLayout.vue'
import { CONTACT } from '../constants/contact.js'

/* فقط اطلاعاتی نمایش داده می‌شود که در constants/contact.js واقعاً پر شده باشد. فرمی که جایی نفرستد ساخته نشده است. */
export default {components:{PublicLayout},
  setup(){const rows=computed(()=>[CONTACT.email&&{k:'ایمیل',v:CONTACT.email,href:'mailto:'+CONTACT.email,ltr:true},CONTACT.phone&&{k:'تلفن',v:CONTACT.phone,href:'tel:'+CONTACT.phone,ltr:true},CONTACT.address&&{k:'نشانی',v:CONTACT.address}].filter(Boolean));return{rows}}}
</script>

<template>
  <public-layout>
    <section class="lp-pagehead"><div class="lp-wrap"><p class="lp-eyebrow">ارتباط با ما</p><h1>در کنار تو هستیم</h1><p class="lp-lead">برای پرسش، پشتیبانی یا پیشنهاد.</p></div></section>
    <div class="lp-wrap lp-article">
      <ul v-if="rows.length" class="lp-contact"><li v-for="r in rows" :key="r.k"><small>{{r.k}}</small><a v-if="r.href" :href="r.href" :dir="r.ltr?'ltr':null">{{r.v}}</a><span v-else>{{r.v}}</span></li></ul>
      <section v-else class="lp-ib"><h2>راه ارتباطی هنوز اعلام نشده است</h2><p>پرتوراه در مرحلهٔ نمایش نسخهٔ اولیه است و هنوز شمارهٔ تماس، ایمیل یا نشانی عمومی ندارد. به‌محض اعلام، در همین صفحه قرار می‌گیرد.</p></section>
      <div class="lp-cta"><router-link class="lp-btn ghost" to="/guide">راهنما</router-link></div>
    </div>
  </public-layout>
</template>
