<script>
import { computed } from 'vue'
import { DAY_NAMES, weekIndex, todayIso, fa } from '../utils/date.js'
import { findRow, titleOf } from '../services/dataStore.js'
import { openForm } from '../composables/useUi.js'
import { rows } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'
import ListView from '../components/lists/ListView.vue'

/* --- برنامهٔ کلاسی: جدول هفتگی + کلاس‌های امروز + فهرست --- */

export default {components:{PageHead,ListView},
  setup(){
    const today=weekIndex(todayIso());
    const week=computed(()=>DAY_NAMES.map((name,day)=>({name,day,list:rows('classes').filter(c=>c.day===day).sort((a,b)=>a.start.localeCompare(b.start))})));
    return{week,today,titleOf,fa,color:c=>(findRow('courses',c.courseId)||{}).color,edit:c=>openForm('classes',{id:c.id})};
  }}
</script>

<template>
  <div class="stack"><page-head title="برنامهٔ کلاسی" back="/academic"></page-head>
    <section class="card"><h3>کلاس‌های امروز</h3><p v-for="c in week[today].list" :key="c.id">{{titleOf('courses',c.courseId)}} · {{fa(c.start)}} تا {{fa(c.end)}}</p><p v-if="!week[today].list.length">امروز کلاسی ندارید.</p></section>
    <section class="card"><h3>جدول هفتگی</h3><div v-for="d in week" :key="d.day" class="dayrow" :class="{today:d.day===today}"><b>{{d.name}}</b><div class="chips">
      <button v-for="c in d.list" :key="c.id" class="slot" :style="{borderColor:color(c)}" @click="edit(c)">{{titleOf('courses',c.courseId)}}<small>{{fa(c.start)}} تا {{fa(c.end)}}</small></button><small v-if="!d.list.length">بدون کلاس</small></div></div></section>
    <list-view table="classes" :embedded="true"></list-view></div>
</template>
