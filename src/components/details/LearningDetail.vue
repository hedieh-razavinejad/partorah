<script>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fa, J } from '../../utils/date.js'
import { findRow, sourceOf } from '../../services/dataStore.js'
import { learningRepository, sessionRepository, questionRepository } from '../../services/repositories/index.js'
import { togglePlan } from '../../services/plan.js'
import { ui, attempt, openForm, askDelete } from '../../composables/useUi.js'
import PageHead from '../common/PageHead.vue'

export default {props:['domain'],components:{PageHead},
  setup(props){
    const route=useRoute(),router=useRouter();
    const id=computed(()=>Number(route.params.id));
    const l=computed(()=>{ui.rev;const x=findRow('learning',id.value);return x?JSON.parse(JSON.stringify(x)):null});
    const source=computed(()=>l.value?sourceOf(l.value.source):null);
    const goSource=()=>{const s=source.value,work=props.domain==='work';
      router.push(s.table==='projects'?'/work/projects/'+s.id:s.table==='tasks'?'/work/tasks':s.table==='resources'?(work?'/work/resources':'/academic/resources'):'/academic/'+s.table)};
    const back=props.domain==='work'?'/work/learning':'/academic/study';
    return{l,id,source,goSource,back,J,fa,openForm,
      edit:()=>openForm('learning',{domain:props.domain,id:id.value}),
      del:()=>askDelete(l.value.title,'جلسه‌ها و سؤال‌های آن هم حذف می‌شوند.',async()=>{const r=await attempt(()=>learningRepository.remove(id.value),'حذف شد');if(r.ok)router.replace(back)}),
      drop:(list,x,name)=>askDelete(name,'',()=>attempt(()=>(list==='sessions'?sessionRepository:questionRepository).remove(id.value,x),'حذف شد')),
      toggle:s=>attempt(()=>togglePlan({type:'session',id:id.value,sessionId:s.id}))};
  }}
</script>

<template>
  <div class="stack"><template v-if="l"><page-head :title="l.title" :back="back"><button class="btn ghost" @click="edit">ویرایش</button></page-head>
    <div class="hero"><p v-if="l.goal">{{l.goal}}</p><template v-if="source"><button v-if="source.row" class="btn gold" @click="goSource">رفتن به منبع: {{source.row.title}}</button><div v-else>منبع حذف شده</div></template><div v-else>بدون منبع</div></div>
    <section class="card"><div class="line"><h3>جلسه‌ها</h3><button class="chip" @click="openForm('session',{parent:id})">افزودن جلسه</button></div>
      <div v-for="s in l.sessions" :key="s.id" class="sub" :class="{done:s.status==='done'}"><button class="check" :class="{on:s.status==='done'}" aria-label="انجام شد" @click="toggle(s)"></button><div class="grow"><div class="t">{{J.long(s.date)}} · {{fa(s.start)}}</div><small>{{fa(s.duration)}} دقیقه {{s.goal}}</small></div><button class="link" @click="openForm('session',{parent:id,id:s.id})">ویرایش</button><button class="link red" @click="drop('sessions',s.id,'جلسهٔ '+J.short(s.date))">حذف</button></div>
      <p v-if="!l.sessions.length">هنوز جلسه‌ای ندارید.</p></section>
    <section class="card"><div class="line"><h3>سؤال‌ها</h3><button class="chip" @click="openForm('question',{parent:id})">افزودن سؤال</button></div>
      <div v-for="q in l.questions" :key="q.id" class="sub"><div class="grow"><div>{{q.text}}</div><small>{{q.answer||'بی‌پاسخ'}}</small></div><button class="link" @click="openForm('question',{parent:id,id:q.id})">پاسخ و ویرایش</button><button class="link red" @click="drop('questions',q.id,q.text)">حذف</button></div>
      <p v-if="!l.questions.length">هنوز سؤالی ندارید.</p></section>
    <button class="btn red" @click="del">حذف این مورد</button></template><p v-else class="card">این مورد دیگر وجود ندارد.</p></div>
</template>
