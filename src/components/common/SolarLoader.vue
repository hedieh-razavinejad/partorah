<script>
import Logo from './AppLogo.vue'

/* لودر حلقه‌ای با لوگو در مرکز؛ نور طلایی دور لوگو می‌چرخد. اندازه با prop تنظیم می‌شود. */
export default {components:{Logo},props:{size:{type:Number,default:160}}}
</script>

<template>
  <div class="sl" :style="{'--s':size+'px'}" role="img" aria-label="در حال بارگذاری"><span class="sl-glow"></span><div class="sl-disc"><logo></logo></div></div>
</template>
