<script>
import PublicHeader from './PublicHeader.vue'
import PublicFooter from './PublicFooter.vue'
import '../../assets/landing.css'
import '../../assets/public.css'

/* قاب مشترک همهٔ صفحه‌های عمومی: هدر، محتوا، فوتر */
export default {components:{PublicHeader,PublicFooter}}
</script>

<template>
  <div class="lp">
    <a class="lp-skip" href="#lp-main">پرش به محتوا</a>
    <public-header></public-header>
    <main id="lp-main" class="lp-main" tabindex="-1"><slot></slot></main>
    <public-footer></public-footer>
  </div>
</template>
