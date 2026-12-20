<script>
import { ref, computed } from 'vue'
import { findRow } from '../services/dataStore.js'
import { openForm } from '../composables/useUi.js'
import { rows } from '../composables/useData.js'
import { copyText } from '../composables/useClipboard.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'
import EmptyState from '../components/common/EmptyState.vue'

/* --- گنجینهٔ اطلاعات مهم شخصی --- */

export default {components:{PageHead,EmptyState,Icon},
  setup(){
    const q=ref('');
    const list=computed(()=>{const s=q.value.trim().toLowerCase();
      return rows('entries').filter(e=>e.kind==='info'&&e.domain==='personal'&&(!s||[e.title,e.body,e.place].join(' ').toLowerCase().includes(s)))});
    const groups=computed(()=>{const g=[];list.value.forEach(e=>{const o=e.ownerTable?findRow(e.ownerTable,e.ownerId):null;const key=o?e.ownerTable+':'+e.ownerId:'free';let x=g.find(y=>y.key===key);if(!x){x={key,title:o?o.title:'اطلاعات آزاد',link:o?'/file/'+e.ownerTable+'/'+e.ownerId:'',list:[]};g.push(x)}x.list.push(e)});return g.sort((a,b)=>(a.key==='free')-(b.key==='free'))});
    const add=()=>openForm('entries',{domain:'personal',preset:{ownerTable:'',ownerId:0,kind:'info'}});
    const edit=e=>openForm('entries',{domain:'personal',id:e.id});
    return{q,groups,list,add,edit,copyText};
  }}
</script>

<template>
  <div class="stack"><page-head title="اطلاعات مهم" sub="نشانی، شماره و کدهایی که نباید فراموش شوند" back="/personal"><button class="btn desktop" @click="add">افزودن</button></page-head>
    <div class="searchbar"><icon n="search"></icon><input type="search" v-model="q" placeholder="جست‌وجو در اطلاعات مهم" aria-label="جست‌وجو"></div>
    <section v-for="g in groups" :key="g.key" class="card vgroup"><div class="line"><h3>{{g.title}}</h3><router-link v-if="g.link" class="link" :to="g.link">باز کردن پرونده</router-link></div>
      <div v-for="e in g.list" :key="e.id" class="erow info"><button class="grow" @click="edit(e)"><small>{{e.title}}</small><b dir="auto">{{e.body||e.place}}</b></button><button class="chip" @click="copyText(e.body||e.place)">کپی</button></div></section>
    <empty-state v-if="!groups.length" text="هنوز اطلاعات مهمی ننوشته‌ای." action="افزودن اطلاعات" @add="add"></empty-state>
    <p class="hint">نسخهٔ نمایشی: این اطلاعات بدون رمزنگاری و فقط در حافظهٔ همین مرورگر ذخیره می‌شود، نه در فضای امن سرور. رمز حساب‌های بانکی و شبکه‌های اجتماعی را اینجا نگذار.</p>
    <button class="fab" aria-label="افزودن" @click="add"><icon n="plus"></icon></button></div>
</template>
