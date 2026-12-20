<script>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { J } from '../../utils/date.js'
import { PRIORITY } from '../../constants/options.js'
import { optionLabel } from '../../constants/schema.js'
import { openForm } from '../../composables/useUi.js'
import { rows, row } from '../../composables/useData.js'
import PageHead from '../common/PageHead.vue'
import ListView from '../lists/ListView.vue'
import EntriesPanel from '../activity/EntriesPanel.vue'

export default {props:['domain'],components:{PageHead,ListView,EntriesPanel},
  setup(props){
    const route=useRoute(),tab=ref(props.domain==='work'?'tasks':'resources');
    const p=computed(()=>row('projects',route.params.id));
    const files=computed(()=>rows('resources',props.domain).filter(r=>props.domain==='work'?r.projectId===Number(route.params.id):p.value&&r.courseId===p.value.courseId));
    const fixed=computed(()=>({projectId:Number(route.params.id)}));
    const label=computed(()=>p.value?optionLabel('projects',props.domain,'status',p.value.status):'');
    return{p,tab,files,fixed,label,J,PRIORITY,back:props.domain==='work'?'/work/projects':'/academic/projects',
      edit:()=>openForm('projects',{domain:props.domain,id:p.value.id}),
      learn:()=>openForm('learning',{domain:'work',preset:{title:p.value.title,source:'projects:'+p.value.id}})};
  }}
</script>

<template>
  <div class="stack"><template v-if="p"><page-head :title="p.title" :back="back"><button class="btn ghost" @click="edit">ویرایش</button></page-head>
    <div class="hero"><div>{{label}} · اولویت {{PRIORITY[p.priority]}}</div><div v-if="p.due">مهلت {{J.full(p.due)}}</div><p v-if="p.desc">{{p.desc}}</p><div v-if="p.members">اعضا: {{p.members}}</div></div>
    <entries-panel v-if="domain==='work'" table="projects" :id="p.id" domain="work"></entries-panel>
    <template v-if="domain==='work'"><button class="btn" @click="learn">افزودن به برنامه یادگیری</button>
      <div class="tabs"><button :class="{on:tab==='tasks'}" @click="tab='tasks'">وظایف</button><button :class="{on:tab==='resources'}" @click="tab='resources'">منابع</button></div>
      <list-view :key="tab" :table="tab" domain="work" :fixed="fixed" :embedded="true"></list-view></template>
    <section v-else class="card"><h3>فایل‌ها و لینک‌های درس</h3><p v-for="r in files" :key="r.id">{{r.title}} <a v-if="r.url" class="link" :href="r.url" target="_blank" rel="noopener">باز کردن</a></p><p v-if="!files.length">منبعی ثبت نشده است.</p><router-link class="link" to="/academic/resources">مدیریت منابع</router-link></section></template>
    <p v-else class="card">این پروژه دیگر وجود ندارد.</p></div>
</template>
