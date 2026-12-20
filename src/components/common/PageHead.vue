<script>
import { useRouter } from 'vue-router'
import Icon from './AppIcon.vue'
import { goBack } from '../../utils/navigation.js'

/* ===== views ===== */

export default {props:['title','sub','back'],components:{Icon},
  setup(){const router=useRouter();return{go:p=>goBack(router,p)}}}
</script>

<template>
  <header class="head"><button v-if="back" class="round" aria-label="بازگشت" @click="go(back)"><icon n="back"></icon></button><div class="grow"><h1>{{title}}</h1><small v-if="sub">{{sub}}</small></div><slot></slot></header>
</template>
