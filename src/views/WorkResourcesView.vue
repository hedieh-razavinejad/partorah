<script>
import { ref, computed } from 'vue'
import { findRow } from '../services/dataStore.js'
import { openForm } from '../composables/useUi.js'
import { rows } from '../composables/useData.js'
import { copyText } from '../composables/useClipboard.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'
import EmptyState from '../components/common/EmptyState.vue'

/* --- منابع کاری: همهٔ فایل‌ها، لینک‌ها و اطلاعات هر پروژه و مهارت در یک جا --- */

export default {components:{PageHead,EmptyState,Icon},
  setup(){
    const q=ref('');
    const hit=(...a)=>{const s=q.value.trim().toLowerCase();return!s||a.join(' ').toLowerCase().includes(s)};
    const groups=computed(()=>{const out=[];
      const owner=(table,r)=>({key:table+':'+r.id,title:(table==='projects'?'پروژه: ':'مهارت: ')+r.title,link:table==='projects'?'/work/projects/'+r.id:'/work/skills/'+r.id,table,id:r.id,items:[]});
      const gs={};
      const g=(table,r)=>gs[table+':'+r.id]||(gs[table+':'+r.id]=(out.push(owner(table,r)),out[out.length-1]));
      const free={key:'free',title:'عمومی',link:'',items:[]};
      rows('resources').filter(r=>r.domain==='work'&&hit(r.title,r.desc,r.url)).forEach(r=>{const p=r.projectId&&findRow('projects',r.projectId),s=r.skillId&&findRow('skills',r.skillId);
        (p?g('projects',p):s?g('skills',s):free).items.push({k:'res',id:r.id,title:r.title,url:r.url,sub:r.desc||'',file:r.file&&r.file.name})});
      rows('entries').filter(e=>e.domain==='work'&&e.kind!=='step'&&hit(e.title,e.body,e.place)).forEach(e=>{const o=e.ownerTable&&findRow(e.ownerTable,e.ownerId);
        ((o&&(e.ownerTable==='projects'||e.ownerTable==='skills'))?g(e.ownerTable,o):free).items.push({k:'ent',id:e.id,title:e.title,sub:e.body||e.place||'',info:e.kind==='info'})});
      if(free.items.length)out.push(free);return out});
    const addRes=()=>openForm('resources',{domain:'work'});
    const addInfo=()=>openForm('entries',{domain:'work',preset:{ownerTable:'',ownerId:0,kind:'info'}});
    const edit=i=>i.k==='res'?openForm('resources',{domain:'work',id:i.id}):openForm('entries',{domain:'work',id:i.id});
    return{q,groups,addRes,addInfo,edit,copyText};
  }}
</script>

<template>
  <div class="stack"><page-head title="منابع" sub="هرچه برای هر پروژه نوشته‌ای، یک‌جا" back="/work"><button class="btn desktop" @click="addRes">افزودن منبع</button></page-head>
    <div class="searchbar"><icon n="search"></icon><input type="search" v-model="q" placeholder="جست‌وجو در منابع و اطلاعات" aria-label="جست‌وجو"></div>
    <div class="two"><button class="btn" @click="addRes">＋ فایل یا لینک</button><button class="btn ghost" @click="addInfo">＋ اطلاعات (نام، شماره، نکته)</button></div>
    <section v-for="g in groups" :key="g.key" class="card vgroup"><div class="line"><h3>{{g.title}}</h3><router-link v-if="g.link" class="link" :to="g.link">باز کردن</router-link></div>
      <div v-for="i in g.items" :key="i.k+i.id" class="erow" :class="{info:i.info}"><button class="grow" @click="edit(i)"><b>{{i.title}}</b><small v-if="i.sub" class="pre">{{i.sub}}</small><small v-if="i.file">📎 {{i.file}}</small></button>
        <a v-if="i.url" class="chip" :href="i.url" target="_blank" rel="noopener">باز کردن</a><button v-else-if="i.info" class="chip" @click="copyText(i.sub)">کپی</button></div></section>
    <empty-state v-if="!groups.length" text="منبعی پیدا نشد." action="افزودن منبع" @add="addRes"></empty-state></div>
</template>
