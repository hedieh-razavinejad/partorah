<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { openForm } from '../composables/useUi.js'
import { rows, row } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'
import EntriesPanel from '../components/activity/EntriesPanel.vue'

export default {components:{PageHead,EntriesPanel},
  setup(){
    const route=useRoute();
    const s=computed(()=>row('skills',route.params.id));
    const items=computed(()=>rows('learning','work').filter(l=>l.skillId===Number(route.params.id)));
    return{s,items,add:()=>openForm('learning',{domain:'work',preset:{title:s.value.title,skillId:s.value.id}}),edit:()=>openForm('skills',{id:s.value.id})};
  }}
</script>

<template>
  <div class="stack"><template v-if="s"><page-head :title="s.title" back="/work/skills"><button class="btn ghost" @click="edit">ویرایش</button></page-head>
    <div class="hero"><div>سطح فعلی: {{s.level||'ثبت نشده'}}</div><div>سطح هدف: {{s.target||'ثبت نشده'}}</div><p v-if="s.why">{{s.why}}</p></div>
    <entries-panel table="skills" :id="s.id" domain="work"></entries-panel>
    <h3>موردهای یادگیری این مهارت</h3><router-link v-for="l in items" :key="l.id" class="record" :to="'/work/learning/'+l.id">{{l.title}}</router-link>
    <button class="btn" @click="add">افزودن به برنامه یادگیری</button></template><p v-else class="card">این مهارت دیگر وجود ندارد.</p></div>
</template>
