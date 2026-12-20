<script>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ui } from '../composables/useUi.js'
import Icon from '../components/common/AppIcon.vue'

export default {
  components: { Icon },
  setup() {
    const route=useRoute(),router=useRouter();
    /* ترتیب از راست به چپ؛ خانه وسط است و تقویم سمت راست آن */
    const nav=[{key:'add',label:'افزودن',icon:'plus'},{key:'month',label:'تقویم',icon:'calendar',to:'/plan?tab=month'},{key:'home',label:'خانه',icon:'home',to:'/dashboard'},{key:'today',label:'امروز',icon:'today',to:'/plan?tab=today'},{key:'notes',label:'بارش فکری',icon:'bulb',to:'/notes'}];
    const isOn=to=>to.includes('?')?route.path==='/plan'&&(route.query.tab||'today')===to.split('tab=')[1]:route.fullPath===to;
    const active=computed(()=>nav.findIndex(n=>n.to&&isOn(n.to)));
    let last=2;
    const pos=computed(()=>{if(active.value>=0)last=active.value;return last});
    const tap=n=>{if(!n.to){ui.sheet={kind:'add',n:Date.now()};return}router.push(n.to)};
    return{nav,active,pos,tap};
  }
}
</script>

<template>
  <nav class="nav" aria-label="منوی پایین"><div class="navrow">
        <span class="ind" :class="{hide:active<0}" :style="'transform:translateX('+(-100*pos)+'%)'" aria-hidden="true"><b><icon :key="nav[pos].key" :n="nav[pos].icon"></icon></b></span>
        <button v-for="(n,i) in nav" :key="n.key" :class="{on:active===i,plus:n.key==='add'}" :aria-current="active===i?'page':null" @click="tap(n)"><i><icon :n="n.icon"></icon></i><span>{{n.label}}</span></button></div></nav>
</template>
