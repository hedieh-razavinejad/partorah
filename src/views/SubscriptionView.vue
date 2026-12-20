<script>
import { ref, computed } from 'vue'
import { fa, J } from '../utils/date.js'
import { PLANS, PLAN_LABEL, PLAN_FAQ } from '../constants/plans.js'
import { getCurrentUser } from '../services/userService.js'
import { auth } from '../services/auth.js'
import { ui, attempt } from '../composables/useUi.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'
import SegTabs from '../components/common/SegTabs.vue'

/* --- اشتراک و پلن‌ها (نمایشی) --- */

export default {components:{PageHead,Icon,SegTabs},
  setup(){
    const cur=computed(()=>{ui.rev;const u=getCurrentUser()||{};return{plan:u.plan||'free',until:u.planUntil||'',phone:u.phone}});
    const billing=ref('year');
    const plus=computed(()=>PLANS.find(p=>p.key===billing.value));
    const set=k=>attempt(()=>auth.setPlan(k),k==='free'?'به پلن رایگان برگشتید.':'پلن نمایشی فعال شد. پرداختی انجام نشده و امکانات «به‌زودی» هنوز ساخته نشده‌اند.');
    const money=n=>fa(n.toLocaleString('en-US').replace(/,/g,'٬'));
    const perMonth=Math.round(PLANS[2].price/12);
    const saving=Math.round((1-PLANS[2].price/(PLANS[1].price*12))*100);
    const isPlus=computed(()=>['trial','month','year'].includes(cur.value.plan));
    return{cur,billing,plus,set,PLANS,PLAN_LABEL,PLAN_FAQ,money,perMonth,saving,isPlus,J,fa,
      bills:[['month','ماهانه'],['year','سالانه']],
      later:['خواندن برنامه از عکس یا PDF با هوش مصنوعی','یادآوری خودکار کارها و مهلت‌ها','همگام‌سازی چند دستگاه','عادت‌ها، اهداف و گزارش‌ها'],
      steps:[['۱','پلن را انتخاب کن'],['۲','پرداخت (به‌زودی وصل می‌شود)'],['۳','امکانات پلاس فعال می‌شود']]};
  }}
</script>

<template>
  <div class="stack subpage"><page-head title="اشتراک" sub="ساده و شفاف" back="/profile"></page-head>
    <section class="hero sub"><small>الان شما</small><h2>{{PLAN_LABEL[cur.plan]}}</h2><p v-if="cur.until">تا {{J.full(cur.until)}}</p><p v-else-if="!isPlus">همهٔ امکانات فعلی برنامه برای شما رایگان است و محدودیتی ندارد.</p>
      <button v-if="!isPlus" class="btn gold" @click="set('trial')">۱۴ روز پرتو پلاس را رایگان امتحان کن</button><button v-else class="btn ghost light" @click="set('free')">برگشت به رایگان</button></section>

    <section class="card"><h3>پرتو پلاس چیست؟</h3><p class="lead">پلاس قرار است کارهایی را از دوش تو بردارد که الان باید خودت انجام بدهی: برنامه را از روی عکس بخواند، مهلت‌ها را یادآوری کند و همه‌جا همراهت باشد.</p>
      <ul class="feat later"><li v-for="f in later" :key="f"><icon n="star"></icon><span>{{f}}</span><em>به‌زودی</em></li></ul></section>

    <h3 class="sechead">هزینه</h3>
    <seg-tabs v-model="billing" :items="bills"></seg-tabs>
    <article class="card plan best"><span v-if="billing==='year'" class="ribbon">{{fa(saving)}}٪ ارزان‌تر از ماهانه</span>
      <div class="phead"><div class="grow"><h3>{{plus.name}}</h3><small>{{plus.lead}}</small></div>
        <div class="price"><b>{{money(plus.price)}}</b><small>تومان / {{plus.per}}</small><em v-if="billing==='year'">یعنی ماهی {{money(perMonth)}} تومان</em></div></div>
      <ul class="feat"><li v-for="f in plus.features" :key="f"><icon n="check"></icon>{{f}}</li></ul>
      <button v-if="!isPlus" class="btn gold" @click="set(billing)">فعال‌سازی نمایشی پرتو پلاس</button><span v-else class="tag gold">پلاس نمایشی برای شما فعال است</span></article>
    <article class="card plan" :class="{current:!isPlus}"><div class="phead"><div class="grow"><h3>رایگان</h3><small>{{PLANS[0].lead}}</small></div><div class="price"><b>۰</b><small>تومان</small></div></div>
      <ul class="feat"><li v-for="f in PLANS[0].features" :key="f"><icon n="check"></icon>{{f}}</li></ul></article>

    <section class="card"><h3>چطور فعال می‌شود؟</h3><ol class="steps"><li v-for="s in steps" :key="s[0]"><b>{{s[0]}}</b><span>{{s[1]}}</span></li></ol></section>
    <section class="card"><h3>سؤال‌های رایج</h3><div v-for="q in PLAN_FAQ" :key="q[0]" class="faq"><b>{{q[0]}}</b><p>{{q[1]}}</p></div></section>
    <p class="hint">قیمت‌ها نمونه‌اند و پرداخت واقعی هنوز وصل نشده است. امکانات «به‌زودی» هنوز ساخته نشده‌اند.</p></div>
</template>
