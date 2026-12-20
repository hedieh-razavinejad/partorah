<script>
import { computed } from 'vue'
import { todayIso, fa, J } from '../../utils/date.js'
import { entryRepository } from '../../services/repositories/index.js'
import { attempt, openForm, askDelete } from '../../composables/useUi.js'
import { rows } from '../../composables/useData.js'
import { copyText } from '../../composables/useClipboard.js'
import Icon from '../common/AppIcon.vue'

export default {props:['table','id','domain'],components:{Icon},
  setup(props){
    const mine=computed(()=>{return rows('entries').filter(e=>e.ownerTable===props.table&&e.ownerId===Number(props.id))});
    const steps=computed(()=>mine.value.filter(e=>e.kind==='step').sort((a,b)=>(a.done-b.done)||(a.date||'9').localeCompare(b.date||'9')));
    const infos=computed(()=>mine.value.filter(e=>e.kind==='info'));
    const notes=computed(()=>mine.value.filter(e=>e.kind==='note'));
    const cost=computed(()=>steps.value.reduce((s,e)=>s+(Number(e.cost)||0),0));
    const add=kind=>openForm('entries',{domain:props.domain,preset:{ownerTable:props.table,ownerId:Number(props.id),kind}});
    const edit=e=>openForm('entries',{domain:e.domain||props.domain,id:e.id});
    const drop=e=>askDelete(e.title,'',()=>attempt(()=>entryRepository.remove(e.id),'حذف شد'));
    const flip=e=>attempt(()=>entryRepository.patch(e.id,{done:!e.done}));
    const left=e=>{if(!e.date)return'';const n=Math.round((new Date(e.date)-new Date(todayIso()))/864e5);return n<0?fa(-n)+' روز گذشته':n===0?'امروز':n===1?'فردا':fa(n)+' روز مانده'};
    return{steps,infos,notes,cost,add,edit,drop,flip,left,copyText,J,fa};
  }}
</script>

<template>
  <div class="stack entries">
    <section class="card esec"><div class="line"><h3>مرحله‌ها و برنامه</h3><button class="chip gold" @click="add('step')">＋ مرحله</button></div>
      <p v-if="cost" class="hint">جمع هزینه‌ها: {{fa(cost.toLocaleString('en-US'))}} تومان</p>
      <div v-for="e in steps" :key="e.id" class="erow" :class="{done:e.done}"><button class="check" :class="{on:e.done}" aria-label="انجام شد" @click="flip(e)"><icon v-if="e.done" n="check"></icon></button>
        <button class="grow" @click="edit(e)"><b>{{e.title}}</b><small><template v-if="e.date">{{J.short(e.date)}} · {{left(e)}}</template><template v-if="e.cost"> · {{fa(Number(e.cost).toLocaleString('en-US'))}} تومان</template><template v-if="e.place"> · {{e.place}}</template></small><small v-if="e.body">{{e.body}}</small></button><button class="link red" @click="drop(e)">حذف</button></div>
      <p v-if="!steps.length" class="hint">هنوز مرحله‌ای ننوشته‌ای؛ مثلاً «اول آزمایش، بعد دکتر».</p></section>
    <section class="card esec"><div class="line"><h3>اطلاعات مهم</h3><button class="chip gold" @click="add('info')">＋ اطلاعات</button></div>
      <div v-for="e in infos" :key="e.id" class="erow info"><button class="grow" @click="edit(e)"><small>{{e.title}}</small><b dir="auto">{{e.body||e.place}}</b><small v-if="e.body&&e.place">{{e.place}}</small></button><button class="chip" @click="copyText(e.body||e.place)">کپی</button><button class="link red" @click="drop(e)">حذف</button></div>
      <p v-if="!infos.length" class="hint">نشانی، شماره، کد یا هر چیزی که نباید فراموش شود.</p></section>
    <section class="card esec"><div class="line"><h3>یادداشت‌ها</h3><button class="chip gold" @click="add('note')">＋ یادداشت</button></div>
      <div v-for="e in notes" :key="e.id" class="erow"><button class="grow" @click="edit(e)"><b>{{e.title}}</b><small class="pre">{{e.body}}</small></button><button class="link red" @click="drop(e)">حذف</button></div>
      <p v-if="!notes.length" class="hint">نکته‌ها، سلیقه‌ها و حرف‌هایی که باید یادت بماند.</p></section></div>
</template>
