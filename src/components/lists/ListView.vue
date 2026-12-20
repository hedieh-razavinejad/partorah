<script>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DAY_NAMES, addDays, todayIso, fa, J } from '../../utils/date.js'
import { PRIORITY } from '../../constants/options.js'
import { SCHEMA, oneName, optionLabel } from '../../constants/schema.js'
import { getSettings, titleOf } from '../../services/dataStore.js'
import { repositoryFor } from '../../services/repositories/index.js'
import { attempt, openForm, askDelete } from '../../composables/useUi.js'
import { rows } from '../../composables/useData.js'
import Icon from '../common/AppIcon.vue'
import PageHead from '../common/PageHead.vue'
import EmptyState from '../common/EmptyState.vue'
import PSelect from '../forms/PSelect.vue'

/* --- الگوی صفحهٔ فهرست (۸.۲): عنوان، افزودن، جست‌وجو، فیلتر، فهرست، صفحه‌بندی --- */

export default {props:['table','domain','title','back','fixed','embedded'],components:{PageHead,EmptyState,Icon,PSelect},
  setup(props){
    const router=useRouter(),t=todayIso();
    const q=ref(''),filters=reactive({}),showFilters=ref(false),sort=ref(['exams','assignments','tasks','events'].includes(props.table)?'date':'title'),page=ref(1),scope=ref('');
    const fields=SCHEMA[props.table].fields(props.domain);
    const filterable=fields.filter(f=>f.type==='select'&&['courseId','status','priority','category','day','type','projectId','skillId'].includes(f.key));
    filterable.forEach(f=>filters[f.key]='');
    const dateKey=r=>r.date||r.due||'';
    const all=computed(()=>{
      let l=rows(props.table,props.domain);
      Object.entries(props.fixed||{}).forEach(([k,v])=>l=l.filter(r=>r[k]===v));
      if(q.value.trim()){const s=q.value.trim().toLowerCase();l=l.filter(r=>[r.title,r.desc,r.teacher,r.place,r.table,props.table==='classes'?titleOf('courses',r.courseId):''].join(' ').toLowerCase().includes(s))}
      Object.entries(filters).forEach(([k,v])=>{if(v!=='')l=l.filter(r=>String(r[k])===String(v))});
      if(scope.value==='soon')l=l.filter(r=>r.status!=='done'&&r.due&&r.due>=t&&r.due<=addDays(t,getSettings().dueDays||3));
      if(scope.value==='today')l=l.filter(r=>dateKey(r)===t);
      if(scope.value==='upcoming')l=l.filter(r=>dateKey(r)>=t&&r.status!=='done');
      if(scope.value==='past')l=l.filter(r=>dateKey(r)<t||r.status==='done');
      if(scope.value==='open')l=l.filter(r=>r.status!=='done');
      const name=r=>r.title||titleOf('courses',r.courseId);
      if(props.table==='classes')return l.sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start));
      return l.sort((a,b)=>sort.value==='date'?(dateKey(a)||'9').localeCompare(dateKey(b)||'9'):name(a).localeCompare(name(b),'fa'));
    });
    const pages=computed(()=>Math.max(1,Math.ceil(all.value.length/8)));
    const list=computed(()=>{const p=Math.min(page.value,pages.value);return all.value.slice((p-1)*8,p*8)});
    const scopes={assignments:[['open','انجام‌نشده'],['soon','نزدیک به موعد']],exams:[['upcoming','پیش‌رو'],['past','گذشته']],tasks:[['today','امروز'],['upcoming','پیش‌رو'],['open','انجام‌نشده']],events:[['today','امروز'],['upcoming','پیش‌رو'],['past','گذشته']]}[props.table]||[];
    const label=(k,v)=>optionLabel(props.table,props.domain,k,v);
    const main=r=>props.table==='classes'?titleOf('courses',r.courseId):r.title;
    const meta=r=>[
      props.table!=='classes'&&r.courseId?titleOf('courses',r.courseId):'',
      props.table==='classes'?DAY_NAMES[r.day]+' '+fa(r.start)+' تا '+fa(r.end):'',
      r.teacher,r.place,r.units?fa(r.units)+' واحد':'',r.org,
      r.date?J.long(r.date)+(r.start?' · '+fa(r.start):''):'',
      r.due?'مهلت '+J.short(r.due):'',
      r.projectId?titleOf('projects',r.projectId):'',r.level?'سطح '+r.level+(r.target?' ← '+r.target:''):'',
      r.type,r.category,r.file?r.file.name:''].filter(Boolean).join(' · ');
    const add=()=>{

      openForm(props.table,{domain:props.domain,preset:{...(props.fixed||{})}});
    };
    const edit=r=>openForm(props.table,{domain:props.domain,id:r.id});
    const del=r=>askDelete(main(r),props.table==='courses'?'کلاس‌ها، امتحان‌ها و تکالیف این درس هم حذف می‌شوند.':'',()=>attempt(()=>repositoryFor(props.table).remove(r.id),'حذف شد'));
    const detail=r=>{
      if(props.table==='courses')return'/academic/courses/'+r.id;
      if(props.table==='projects')return(props.domain==='work'?'/work/projects/':'/academic/projects/')+r.id;
      if(props.table==='learning')return(props.domain==='work'?'/work/learning/':'/academic/study/')+r.id;
      if(props.table==='skills')return'/work/skills/'+r.id;
      if(props.table==='tasks'||(props.table==='events'&&props.domain==='personal'))return'/file/'+props.table+'/'+r.id;
      return'';
    };
    const quickStatus=(r,i)=>{const o=fields.find(f=>f.key==='status').options();return attempt(()=>repositoryFor(props.table).patch(r.id,{status:o[Number(i)][0]}))};
    const statusIndex=r=>fields.find(f=>f.key==='status').options().findIndex(o=>o[0]===r.status);
    const learn=r=>{
      const domain=props.domain||'academic';
      openForm('learning',{domain,preset:{title:r.title,source:props.table+':'+r.id,courseId:r.courseId||'',skillId:r.skillId||''}});
    };
    const canLearn=['resources','tasks','projects','exams','assignments'].includes(props.table)&&props.domain!=='personal';
    const statusField=fields.find(f=>f.key==='status');
    const statusOpts=statusField?statusField.options().map((o,i)=>[i,o[1]]):[];
    const optsOf=f=>[['','همه'],...f.options(props.domain)];
    const sortOpts=[['title','نام'],['date','تاریخ']];
    return{statusOpts,optsOf,sortOpts,q,filters,showFilters,sort,page,pages,scope,scopes,filterable,list,all,main,meta,add,edit,del,detail,label,quickStatus,statusIndex,canLearn,learn,fields,fa,oneName,PRIORITY,
      open:r=>{const p=detail(r);p?router.push(p):edit(r)},hasStatus:fields.some(f=>f.key==='status'),
      quickable:['assignments','tasks'].includes(props.table)};
  }}
</script>

<template>
  <div class="stack">
    <page-head v-if="!embedded" :title="title" :back="back" :sub="fa(all.length)+' مورد'"><button class="btn desktop" @click="add">افزودن</button></page-head>
    <button v-else class="btn" @click="add">افزودن {{oneName(table,domain)}}</button>
    <div class="searchbar"><icon n="search"></icon><input type="search" v-model="q" placeholder="جست‌وجو" aria-label="جست‌وجو"><button class="round" aria-label="فیلتر و مرتب‌سازی" @click="showFilters=!showFilters"><icon n="filter"></icon></button></div>
    <div v-if="showFilters" class="card two">
      <div v-for="f in filterable" :key="f.key" class="field"><span>{{f.label}}</span><p-select v-model="filters[f.key]" :options="optsOf(f)" :label="f.label"></p-select></div>
      <div class="field"><span>مرتب‌سازی</span><p-select v-model="sort" :options="sortOpts" label="مرتب‌سازی"></p-select></div></div>
    <div v-if="scopes.length" class="chips"><button class="chip" :class="{on:scope===''}" @click="scope=''">همه</button><button v-for="s in scopes" :key="s[0]" class="chip" :class="{on:scope===s[0]}" @click="scope=s[0]">{{s[1]}}</button></div>
    <div class="list"><article v-for="r in list" :key="r.id" class="record">
      <button class="grow" @click="open(r)"><div class="t"><i v-if="r.color" class="swatch" :style="{background:r.color}"></i>{{main(r)}}</div><small>{{meta(r)}}</small></button>
      <div class="meta-tags"><span v-if="r.priority" class="tag">اولویت {{PRIORITY[r.priority]}}</span>
        <p-select v-if="quickable" class="small" :model-value="statusIndex(r)" :options="statusOpts" label="وضعیت" @update:modelValue="quickStatus(r,$event)"></p-select>
        <span v-else-if="hasStatus&&r.status" class="tag gold">{{label('status',r.status)}}</span></div>
      <div class="tools"><a v-if="r.url" class="link" :href="r.url" target="_blank" rel="noopener">باز کردن لینک</a>
        <button v-if="canLearn" class="link" @click="learn(r)">{{domain==='work'?'افزودن به برنامه یادگیری':'افزودن به برنامه مطالعه'}}</button>
        <button class="link" @click="edit(r)">ویرایش</button><button class="link red" @click="del(r)">حذف</button></div></article></div>
    <empty-state v-if="!all.length" text="موردی پیدا نشد." :action="'افزودن '+oneName(table,domain)" @add="add"></empty-state>
    <div v-if="pages>1" class="line"><button class="chip" :disabled="page<=1" @click="page--">قبلی</button><small>صفحهٔ {{fa(page)}} از {{fa(pages)}}</small><button class="chip" :disabled="page>=pages" @click="page++">بعدی</button></div>
    <button v-if="!embedded" class="fab" aria-label="افزودن" @click="add"><icon n="plus"></icon></button></div>
</template>
