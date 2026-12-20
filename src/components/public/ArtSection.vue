<script>
import { ref } from 'vue'
import { useScrollProgress } from '../../composables/useScrollProgress.js'

/* بخشی از صفحه که «پنجره‌ای» از تصویر اصلی مسیر (assets/art/partorah-path.webp) پشت خود دارد.
   f: نقطهٔ مرکزی پنجره در تصویر (۰ تا ۱)، w: عرض نمایش تصویر. --p با اسکرول عوض می‌شود و فقط یک جابه‌جایی کم (پارالاکس) می‌دهد. */
export default {
  props:{f:{type:Number,default:.5},w:{type:Number,default:1000},tag:{type:String,default:'section'}},
  setup(){
    const el=ref(null);
    useScrollProgress(()=>el.value);
    return{el};
  }}
</script>

<template>
  <component :is="tag" ref="el" class="lp-sec lp-art" :style="{'--f':f,'--w':w+'px'}"><slot></slot></component>
</template>
