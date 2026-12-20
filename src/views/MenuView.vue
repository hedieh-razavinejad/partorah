<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { TABLES } from '../constants/app.js'
import { oneName } from '../constants/schema.js'
import { tableRows } from '../services/dataStore.js'
import { auth } from '../services/auth.js'
import { findRow } from '../services/dataStore.js'
import { ui, touch, openForm, closeSheet } from '../composables/useUi.js'
import { me } from '../composables/useData.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'

/* --- منو و جست‌وجوی سراسری (CR-08) --- */

export default {components:{PageHead,Icon},
  setup(){
    const q=ref(''),router=useRouter();
    const user=computed(me);
    const results=computed(()=>{ui.rev;const s=q.value.trim().toLowerCase();if(!s)return[];
      return TABLES.filter(t=>t!=='notes').flatMap(t=>tableRows(t).filter(r=>[r.title,r.desc,r.note,r.goal,r.body].join(' ').toLowerCase().includes(s)).map(r=>({table:t,id:r.id,domain:r.domain,title:r.title,kind:oneName(t,r.domain)}))).slice(0,20)});
    const open=x=>{
      if(x.table==='entries'){const e=findRow('entries',x.id);router.push(e&&e.ownerTable?'/file/'+e.ownerTable+'/'+e.ownerId:'/personal/vault')}
      else if(x.table==='tasks')router.push('/file/tasks/'+x.id);
      else if(x.table==='courses')router.push('/academic/courses/'+x.id);
      else if(x.table==='skills')router.push('/work/skills/'+x.id);
      else if(x.table==='learning')router.push((x.domain==='work'?'/work/learning/':'/academic/study/')+x.id);
      else openForm(x.table,{id:x.id,domain:x.domain});
    };
    const links=[['/academic','تحصیلی','academic'],['/work','کاری و مهارتی','work'],['/personal','شخصی','personal'],['/profile','پروفایل','personal'],['/settings','تنظیمات','settings']];
    return{q,results,open,user,links,logout:()=>{closeSheet();auth.logout();router.replace('/login');touch()}};
  }}
</script>

<template>
  <div class="stack"><page-head title="جست‌وجو"></page-head>
    <div class="searchbar"><icon n="search"></icon><input type="search" v-model="q" placeholder="جست‌وجو در همهٔ اطلاعات" aria-label="جست‌وجوی سراسری"></div>
    <button v-for="x in results" :key="x.table+x.id" class="record line" @click="open(x)"><b>{{x.title}}</b><span class="tag">{{x.kind}}</span></button>
    <p v-if="q&&!results.length" class="card">چیزی پیدا نشد.</p>
    <p v-if="!q" class="hint">نام یک درس، کار، امتحان یا یادداشت را بنویس تا پیدایش کنم.</p></div>
</template>
