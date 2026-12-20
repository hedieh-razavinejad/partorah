<script>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { openForm } from '../composables/useUi.js'
import { row } from '../composables/useData.js'
import PageHead from '../components/common/PageHead.vue'
import ListView from '../components/lists/ListView.vue'

/* --- جزئیات‌ها --- */

export default {components:{PageHead,ListView},
  setup(){
    const route=useRoute(),tab=ref('classes');
    const course=computed(()=>row('courses',route.params.id));
    const fixed=computed(()=>({courseId:Number(route.params.id)}));
    return{course,fixed,tab,tabs:[['classes','کلاس‌ها'],['exams','امتحان‌ها'],['assignments','تکالیف'],['learning','مطالعه'],['resources','منابع']],edit:()=>openForm('courses',{id:course.value.id})};
  }}
</script>

<template>
  <div class="stack"><template v-if="course"><page-head :title="course.title" :sub="course.teacher" back="/academic/courses"><button class="btn ghost" @click="edit">ویرایش</button></page-head>
    <div class="tabs"><button v-for="x in tabs" :key="x[0]" :class="{on:tab===x[0]}" @click="tab=x[0]">{{x[1]}}</button></div>
    <list-view :key="tab" :table="tab" :domain="tab==='learning'||tab==='resources'?'academic':undefined" :fixed="fixed" :embedded="true"></list-view></template>
    <p v-else class="card">این درس دیگر وجود ندارد. <router-link class="link" to="/academic/courses">بازگشت به درس‌ها</router-link></p></div>
</template>
