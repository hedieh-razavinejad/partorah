<script>
import { computed } from 'vue'
import { HUBS } from '../constants/hubs.js'
import { ui } from '../composables/useUi.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'

/* --- حوزه‌ها: سه کارت بزرگ با زبانهٔ لبهٔ صفحه، هرکدام با زیرشاخه‌های خودش --- */

export default {components:{PageHead,Icon},
  setup(){
    const defs=[['work','حوزهٔ کاری','work'],['academic','حوزهٔ تحصیلی','academic'],['personal','حوزهٔ شخصی','personal']];
    return{cards:computed(()=>{ui.rev;return defs.map(d=>({key:d[0],title:d[1],icon:d[2],subs:HUBS[d[0]]().slice(0,3)}))})};
  }}
</script>

<template>
  <div class="stack"><page-head title="حوزه‌ها" sub="یکی را انتخاب کن تا زیرشاخه‌هایش را به ترتیب ببینی" back="/dashboard"></page-head>
    <router-link v-for="c in cards" :key="c.key" :to="'/'+c.key" class="acard"><svg class="atab" viewBox="0 0 30 96" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0C30 16 0 10 0 28V68C0 86 30 80 30 96Z"></path></svg><span class="aico"><icon :n="c.icon"></icon></span>
      <h2>{{c.title}}</h2><ul><li v-for="s in c.subs" :key="s[0]"><b>{{s[1]}}</b><small>{{s[2]}}</small></li></ul><em class="more">همهٔ زیرشاخه‌ها<icon n="arrow"></icon></em></router-link></div>
</template>
