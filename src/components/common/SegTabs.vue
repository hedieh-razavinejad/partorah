<script>
import { computed } from 'vue'

/* تب‌های لغزان: مهرهٔ رنگی نرم به تب انتخاب‌شده می‌لغزد */

export default {props:['modelValue','items'],emits:['update:modelValue'],
  setup(props,{emit}){
    const idx=computed(()=>Math.max(0,props.items.findIndex(x=>x[0]===props.modelValue)));
    return{idx,pick:k=>emit('update:modelValue',k)};
  }}
</script>

<template>
  <div class="seg" :style="'--n:'+items.length"><i class="pill" :style="'transform:translateX('+(-100*idx)+'%)'"></i><button v-for="x in items" :key="x[0]" type="button" :class="{on:modelValue===x[0]}" @click="pick(x[0])">{{x[1]}}</button></div>
</template>
