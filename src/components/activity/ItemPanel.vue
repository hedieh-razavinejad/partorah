<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { fa, J } from '../../utils/date.js'
import { DOMAIN, TYPE } from '../../constants/options.js'
import { SCHEMA, optionLabel } from '../../constants/schema.js'
import { tableRows } from '../../services/dataStore.js'
import { togglePlan } from '../../services/plan.js'
import { attempt, openForm, closeSheet } from '../../composables/useUi.js'
import { row } from '../../composables/useData.js'

/* پنل جزئیات فعالیت */
const ITEM_ROUTE={classes:'/academic/schedule',exams:'/academic/exams',assignments:'/academic/assignments'};

export default {props:['item'],
  setup(props){
    const router=useRouter(),i=props.item,done=ref(!!i.done);
    const r=computed(()=>row(i.table,i.id));
    const path=computed(()=>{const x=r.value||{};if(ITEM_ROUTE[i.table])return ITEM_ROUTE[i.table];
      if(i.table==='entries')return x.ownerTable?'/file/'+x.ownerTable+'/'+x.ownerId:'/personal/vault';
      if(i.table==='learning')return(x.domain==='work'?'/work/learning/':'/academic/study/')+i.id;
      if(i.table==='projects')return x.domain==='work'?'/work/projects/'+i.id:'/academic/projects';
      if(i.table==='events')return x.domain==='work'?'/work/schedule':'/personal/events';
      return x.domain==='work'?'/work/tasks':'/personal/tasks'});
    const edit=()=>i.type==='session'?openForm('session',{parent:i.id,id:i.sessionId}):openForm(i.table,{id:i.id,domain:r.value.domain});
    const fieldsOf=()=>{const x=r.value,def=SCHEMA[i.table];if(!x||!def)return[];return def.fields(x.domain).filter(f=>f.key!=='title'&&x[f.key]!==undefined&&x[f.key]!==null&&x[f.key]!=='')};
    const show=(f,v)=>f.type==='date'?J.long(v):f.type==='time'?fa(v):f.type==='select'?optionLabel(i.table,r.value.domain,f.key,v):f.type==='file'?(v.name||'فایل پیوست'):fa(String(v));
    const details=computed(()=>fieldsOf().filter(f=>f.type!=='textarea'&&!['start','end','place'].includes(f.key)).map(f=>({key:f.key,label:f.label,link:f.type==='url',text:f.type==='url'?String(r.value[f.key]):show(f,r.value[f.key])})));
    const texts=computed(()=>fieldsOf().filter(f=>f.type==='textarea').map(f=>({key:f.key,label:f.label,text:String(r.value[f.key])})));
    const related=computed(()=>{const x=r.value;if(!x||i.table==='resources')return[];
      return tableRows('resources').filter(s=>(x.courseId&&s.courseId===x.courseId)||(i.table==='projects'&&s.projectId===i.id)||(x.resourceId&&s.id===x.resourceId)).slice(0,6)});
    const flip=async()=>{const r=await attempt(()=>togglePlan(i));if(r.ok)done.value=!done.value};
    const fileOk=['tasks','events','projects','skills'].includes(i.table);
    return{r,i,done,details,texts,related,TYPE,DOMAIN,J,fa,edit,flip,fileOk,file:()=>{closeSheet();router.push('/file/'+i.table+'/'+i.id)},go:()=>{closeSheet();router.push(path.value)}};
  }}
</script>

<template>
  <div v-if="r" class="stack idetail"><div class="hero"><small>{{TYPE[i.type]}} · {{DOMAIN[i.domain]}}<span v-if="i.priority==='high'"> · مهم</span></small><h2>{{i.title}}</h2>
      <div class="when"><b>{{J.long(i.date)}}</b><span v-if="i.start">ساعت {{fa(i.start)}} تا {{fa(i.end)}}</span><span v-else>تمام‌روز</span></div><div v-if="i.place" class="where">مکان: {{i.place}}</div></div>
    <button v-if="i.checkable" class="btn gold" @click="flip">{{done?'برگرداندن به انجام‌نشده':'علامت‌گذاری به‌عنوان انجام‌شده'}}</button>
    <dl v-if="details.length" class="facts"><div v-for="d in details" :key="d.key"><dt>{{d.label}}</dt><dd><a v-if="d.link" :href="d.text" target="_blank" rel="noopener">{{d.text}}</a><span v-else>{{d.text}}</span></dd></div></dl>
    <section v-for="t in texts" :key="t.key" class="card note"><h4>{{t.label}}</h4><p>{{t.text}}</p></section>
    <section v-if="related.length" class="card note"><h4>منابع مرتبط</h4><p v-for="s in related" :key="s.id">{{s.title}}<small v-if="s.type"> · {{s.type}}</small> <a v-if="s.url" class="link" :href="s.url" target="_blank" rel="noopener">باز کردن</a></p></section>
    <button v-if="fileOk" class="btn gold" @click="file">باز کردن پرونده (مراحل، اطلاعات، یادداشت)</button><button class="btn" @click="edit">ویرایش</button><button class="btn ghost" @click="go">رفتن به صفحهٔ اصلی</button></div>
    <p v-else>این مورد دیگر وجود ندارد.</p>
</template>
