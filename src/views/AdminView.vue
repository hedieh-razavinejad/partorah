<script>
import { ref, computed } from 'vue'
import { fa, latin, J } from '../utils/date.js'
import { PLAN_LABEL } from '../constants/plans.js'
import { listUsers } from '../services/userService.js'
import { errorLog, auditLog } from '../services/logs.js'
import { auth } from '../services/auth.js'
import { ui, attempt } from '../composables/useUi.js'
import PageHead from '../components/common/PageHead.vue'
import PSelect from '../components/forms/PSelect.vue'

/* --- مدیریت محصول (CR-07) --- */

export default {components:{PageHead,PSelect},
  setup(){
    const q=ref(''),status=ref('');
    const list=computed(()=>{ui.rev;return listUsers().filter(u=>(!q.value||(u.phone+' '+u.name).includes(latin(q.value)))&&(!status.value||(status.value==='blocked')===u.blocked))});
    const stats=computed(()=>{ui.rev;const paid=listUsers().filter(u=>['month','year'].includes(u.plan)).length,trial=listUsers().filter(u=>u.plan==='trial').length;return[['کاربران',listUsers().length],['اشتراک فعال',paid],['آزمایشی',trial],['مسدود',listUsers().filter(u=>u.blocked).length]]});
    const toggle=u=>attempt(()=>auth.setBlocked(u.phone,!u.blocked));
    return{q,status,list,stats,toggle,fa,J,PLAN_LABEL,statusOpts:[['','همه'],['active','فعال'],['blocked','مسدود']],errors:computed(()=>{ui.rev;return errorLog.slice(0,10)}),audit:computed(()=>{ui.rev;return auditLog.slice(0,10)})};
  }}
</script>

<template>
  <div class="stack"><page-head title="مدیریت محصول" sub="کاربران، اشتراک‌ها و گزارش‌ها" back="/dashboard"></page-head>
    <div class="stats"><div v-for="s in stats" :key="s[0]"><b>{{fa(s[1])}}</b><small>{{s[0]}}</small></div></div>
    <div class="two"><input type="search" v-model="q" placeholder="شماره یا نام" aria-label="جست‌وجو"><p-select v-model="status" :options="statusOpts" label="وضعیت"></p-select></div>
    <div v-for="u in list" :key="u.phone" class="record line"><div class="grow"><b>{{u.name}}</b><br><small>{{fa(u.phone)}} · عضویت {{J.short(u.joined)}} · {{u.blocked?'مسدود':'فعال'}}</small><span class="tag gold">{{PLAN_LABEL[u.plan||'free']}}</span></div><button v-if="u.role!=='admin'" class="chip" @click="toggle(u)">{{u.blocked?'فعال کردن':'مسدود کردن'}}</button></div>
    <section class="card"><h3>گزارش خطاها</h3><p v-for="(e,i) in errors" :key="i"><small>{{e.code}} · {{e.message}}</small></p><p v-if="!errors.length">خطایی ثبت نشده است.</p></section>
    <section class="card"><h3>گزارش اقدام‌ها</h3><p v-for="(a,i) in audit" :key="i"><small>{{a.text}}</small></p><p v-if="!audit.length">اقدامی ثبت نشده است.</p></section></div>
</template>
