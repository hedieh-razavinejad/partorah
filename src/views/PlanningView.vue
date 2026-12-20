<script>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { addDays, todayIso, fa } from '../utils/date.js'
import { tableRows, findRow } from '../services/dataStore.js'
import { entryRepository } from '../services/repositories/index.js'
import { ui, attempt, openForm } from '../composables/useUi.js'
import PageHead from '../components/common/PageHead.vue'
import EmptyState from '../components/common/EmptyState.vue'

/* --- برنامه‌ریزی کاری: مرحله‌ها، فوری‌ترین‌ها و قدم بعدی هر پروژه --- */

export default {components:{PageHead,EmptyState},
  setup(){
    const t=todayIso(),tomorrow=addDays(t,1),router=useRouter();
    const left=d=>{if(!d)return'';const n=Math.round((new Date(d)-new Date(t))/864e5);return n<0?fa(-n)+' روز گذشته':n===0?'امروز':n===1?'فردا':fa(n)+' روز مانده'};
    const projects=computed(()=>{ui.rev;return tableRows('projects').filter(p=>p.domain==='work'&&p.status!=='done')});
    const urgent=computed(()=>{ui.rev;const l=[];
      tableRows('entries').forEach(e=>{if(e.domain==='work'&&e.kind==='step'&&!e.done){const o=e.ownerTable?findRow(e.ownerTable,e.ownerId):null;l.push({k:'e'+e.id,title:e.title,sub:o?o.title:'',date:e.date||'',kind:'مرحله',step:e,link:o?'/file/'+e.ownerTable+'/'+e.ownerId:''})}});
      tableRows('tasks').forEach(x=>{if(x.domain==='work'&&x.status!=='done'){const p=x.projectId&&findRow('projects',x.projectId);l.push({k:'t'+x.id,title:x.title,sub:p?p.title:'',date:x.due||'',kind:'وظیفه',pri:x.priority==='high',link:'/file/tasks/'+x.id})}});
      return l.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(b.pri?1:0)-(a.pri?1:0)).slice(0,8)});
    const cards=computed(()=>projects.value.map(p=>{
      const st=tableRows('entries').filter(e=>e.ownerTable==='projects'&&e.ownerId===p.id&&e.kind==='step');
      const ts=tableRows('tasks').filter(x=>x.projectId===p.id);
      const total=st.length+ts.length,done=st.filter(e=>e.done).length+ts.filter(x=>x.status==='done').length;
      const nextStep=st.filter(e=>!e.done).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'))[0];
      const nextTask=ts.filter(x=>x.status!=='done').sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'))[0];
      const sk=tableRows('skills').filter(s=>s.projectId===p.id&&s.status!=='done');
      return{p,total,done,pct:total?Math.round(done*100/total):0,nextStep,nextTask,skills:sk}}));
    const addStep=p=>openForm('entries',{domain:'work',preset:{ownerTable:'projects',ownerId:p.id,kind:'step'}});
    const today=e=>attempt(()=>entryRepository.patch(e.id,{date:t}),'برای امروز گذاشته شد');
    return{urgent,cards,left,tomorrow,addStep,today,fa,go:p=>router.push(p)};
  }}
</script>

<template>
  <div class="stack"><page-head title="برنامه‌ریزی" sub="اول به چه چیزی فکر کنم؟" back="/work"></page-head>
    <section class="card"><h3>اول به این‌ها فکر کن</h3>
      <div v-for="u in urgent" :key="u.k" class="erow"><button class="grow" @click="go(u.link)"><b>{{u.title}}</b><small>{{u.kind}}<template v-if="u.sub"> · {{u.sub}}</template></small></button><em class="due" :class="{hot:u.date&&u.date<=tomorrow}">{{u.date?left(u.date):'بدون تاریخ'}}</em>
        <button v-if="u.step" class="chip" @click="today(u.step)">امروز</button></div>
      <p v-if="!urgent.length" class="hint">چیزی عجله ندارد. مرحله‌ها و وظیفه‌هایت را اضافه کن تا اینجا مرتب شوند.</p></section>
    <section v-for="c in cards" :key="c.p.id" class="card pcard"><div class="line"><h3>{{c.p.title}}</h3><small>{{fa(c.pct)}}٪</small></div>
      <div class="pbar"><i :style="{width:c.pct+'%'}"></i></div><small class="hint">{{fa(c.done)}} از {{fa(c.total)}} مرحله و وظیفه انجام شده</small>
      <p v-if="c.nextStep" class="next"><b>قدم بعدی:</b> {{c.nextStep.title}}<small v-if="c.nextStep.date"> · {{left(c.nextStep.date)}}</small></p>
      <p v-else-if="c.nextTask" class="next"><b>وظیفهٔ بعدی:</b> {{c.nextTask.title}}<small v-if="c.nextTask.due"> · {{left(c.nextTask.due)}}</small></p>
      <p v-for="s in c.skills" :key="s.id" class="hint">مهارت لازم: <router-link class="link" :to="'/work/skills/'+s.id">{{s.title}}</router-link></p>
      <div class="two"><button class="btn ghost" @click="addStep(c.p)">＋ مرحله</button><router-link class="btn" :to="'/work/projects/'+c.p.id">باز کردن پروژه</router-link></div></section>
    <empty-state v-if="!cards.length" text="هنوز پروژهٔ کاری فعالی نداری." action="رفتن به پروژه‌ها" @add="go('/work/projects')"></empty-state></div>
</template>
