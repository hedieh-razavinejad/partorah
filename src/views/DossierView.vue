<script>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fa, J } from '../utils/date.js'
import { DOMAIN } from '../constants/options.js'
import { SCHEMA, optionLabel } from '../constants/schema.js'
import { repositoryFor } from '../services/repositories/index.js'
import { isDone, togglePlan } from '../services/plan.js'
import { attempt, openForm, askDelete } from '../composables/useUi.js'
import { row } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'
import EntriesPanel from '../components/activity/EntriesPanel.vue'

/* --- صفحهٔ پرونده: هر کار شخصی/وظیفه/رویداد با همهٔ اطلاعاتش --- */

export default {components:{PageHead,EntriesPanel},
  setup(){
    const route=useRoute(),router=useRouter();
    const table=route.params.table,id=Number(route.params.id);
    const r=computed(()=>['tasks','events','projects','skills'].includes(table)?row(table,id):null);
    const back=computed(()=>{const x=r.value||{};return table==='tasks'?(x.domain==='work'?'/work/tasks':'/personal/tasks'):table==='events'?(x.domain==='work'?'/work/schedule':'/personal/events'):table==='projects'?'/work/projects':'/work/skills'});
    const facts=computed(()=>{const x=r.value,def=SCHEMA[table];if(!x||!def)return[];
      return def.fields(x.domain).filter(f=>f.key!=='title'&&f.type!=='textarea'&&x[f.key]!==undefined&&x[f.key]!==null&&x[f.key]!==''&&!(f.key==='yearly'&&x[f.key]==='0')).map(f=>({key:f.key,label:f.label,text:f.type==='date'?J.long(x[f.key]):f.type==='time'?fa(x[f.key]):f.type==='select'?(f.key==='yearly'?'هر سال':optionLabel(table,x.domain,f.key,x[f.key])||x[f.key]):fa(String(x[f.key]))}))});
    const texts=computed(()=>{const x=r.value,def=SCHEMA[table];if(!x||!def)return[];return def.fields(x.domain).filter(f=>f.type==='textarea'&&x[f.key]).map(f=>({key:f.key,label:f.label,text:x[f.key]}))});
    const hasDone=['tasks','events','projects'].includes(table);
    const isDoneNow=computed(()=>r.value?isDone(table,r.value):false);
    const flip=()=>attempt(()=>togglePlan({table,id,type:'x'}));
    const edit=()=>openForm(table,{id,domain:r.value.domain});
    const del=()=>askDelete(r.value.title,'پروندهٔ این مورد هم پاک می‌شود.',async()=>{const to=back.value;const res=await attempt(()=>repositoryFor(table).remove(id),'حذف شد');if(res.ok)router.replace(to)});
    return{r,back,facts,texts,hasDone,isDoneNow,flip,edit,del,table,id,DOMAIN};
  }}
</script>

<template>
  <div class="stack"><template v-if="r"><page-head :title="r.title" :sub="DOMAIN[r.domain]" :back="back"><button class="btn ghost" @click="edit">ویرایش</button></page-head>
    <section v-if="facts.length||texts.length" class="hero"><dl class="facts"><div v-for="f in facts" :key="f.key"><dt>{{f.label}}</dt><dd>{{f.text}}</dd></div></dl><p v-for="t in texts" :key="t.key">{{t.text}}</p></section>
    <button v-if="hasDone" class="btn gold" @click="flip">{{isDoneNow?'برگرداندن به انجام‌نشده':'علامت‌گذاری به‌عنوان انجام‌شده'}}</button>
    <entries-panel :table="table" :id="id" :domain="r.domain"></entries-panel>
    <button class="btn red" @click="del">حذف این پرونده</button></template>
    <p v-else class="card">این مورد دیگر وجود ندارد. <router-link class="link" to="/personal">بازگشت</router-link></p></div>
</template>
