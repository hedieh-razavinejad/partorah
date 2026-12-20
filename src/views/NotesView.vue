<script>
import { ref, computed } from 'vue'
import { isoOf, addDays, todayIso, fa, J } from '../utils/date.js'
import { NOTE_CATS } from '../constants/options.js'
import { noteRepository } from '../services/repositories/index.js'
import { ui, attempt, toast, openForm, askDelete } from '../composables/useUi.js'
import { rows } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'

export default {components:{PageHead},
  setup(){
    const text=ref(''),cat=ref('ایده'),filter=ref('');
    const dayLabel=iso=>iso===todayIso()?'امروز':iso===addDays(todayIso(),-1)?'دیروز':J.long(iso);
    const groups=computed(()=>{ui.rev;
      const l=rows('notes').filter(n=>!filter.value||n.category===filter.value).reverse(),m=new Map();
      l.forEach(n=>{const d=n.createdAt?isoOf(new Date(n.createdAt)):todayIso();if(!m.has(d))m.set(d,[]);m.get(d).push(n)});
      return[...m].map(([d,items])=>({date:d,label:dayLabel(d),items}))});
    const total=computed(()=>{ui.rev;return rows('notes').length});
    const submit=async()=>{if(!text.value.trim()){toast('اول چیزی بنویسید');return}const r=await attempt(()=>noteRepository.create({title:text.value.trim(),category:cat.value}),'ثبت شد');if(r.ok)text.value=''};
    const timeOf=n=>n.createdAt?fa(new Date(n.createdAt).toTimeString().slice(0,5)):'';
    return{text,cat,filter,groups,total,submit,timeOf,cats:NOTE_CATS,
      del:n=>askDelete(n.title.slice(0,30),'',()=>attempt(()=>noteRepository.remove(n.id),'حذف شد')),
      toTask:n=>openForm('tasks',{domain:'personal',preset:{title:n.title.slice(0,100)}})};
  }}
</script>

<template>
  <div class="stack"><page-head title="بارش فکری" sub="ایده‌ها اینجا نگهداری می‌شوند تا به کار تبدیلشان کنی"></page-head>
    <form class="card" @submit.prevent="submit"><textarea v-model="text" rows="3" maxlength="500" aria-label="ایده" placeholder="ایده یا فکر تازه…"></textarea>
      <div class="chips"><button type="button" v-for="c in cats" :key="c" class="chip" :class="{on:cat===c}" @click="cat=c">{{c}}</button></div><button class="btn">ثبت ایده</button></form>
    <div v-if="total" class="chips"><button class="chip" :class="{on:filter===''}" @click="filter=''">همه</button><button v-for="c in cats" :key="c" class="chip" :class="{on:filter===c}" @click="filter=c">{{c}}</button></div>
    <section v-for="g in groups" :key="g.date" class="ngroup"><h3 class="ndate">{{g.label}}</h3>
      <article v-for="n in g.items" :key="n.id" class="record"><div class="t">{{n.title}}</div><div class="line"><small>{{timeOf(n)}}</small><span class="tag gold">{{n.category||'ایده'}}</span></div><div class="tools"><button class="link" @click="toTask(n)">تبدیل به کار</button><button class="link red" @click="del(n)">حذف</button></div></article></section>
    <p v-if="!groups.length" class="card">{{total?'ایده‌ای با این دسته نیست.':'هنوز ایده‌ای ننوشته‌اید.'}}</p></div>
</template>
