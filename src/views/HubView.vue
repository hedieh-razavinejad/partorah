<script>
import { computed } from 'vue'
import { fa } from '../utils/date.js'
import { HUBS } from '../constants/hubs.js'
import { ui } from '../composables/useUi.js'
import PageHead from '../components/common/PageHead.vue'
import Icon from '../components/common/AppIcon.vue'

/* صفحهٔ هر حوزه به شکل دفترچهٔ باز: جلد رنگی، حلقه‌های فنر و زبانه‌های بخش‌ها. داده‌ها از constants/hubs.js */
const NOTEBOOK={academic:'دفترچه تحصیل',work:'دفترچه کاری',personal:'دفترچه زندگی شخصی'}
export default {
  props: ['section', 'title'],
  components: { PageHead, Icon },
  setup: props => ({ fa, book: computed(() => NOTEBOOK[props.section] || props.title), cards: computed(() => { ui.rev; return HUBS[props.section]() }) })
}
</script>

<template>
  <div class="stack"><page-head :title="title" back="/dashboard"></page-head>
    <section class="nbk" :class="section" :aria-label="book">
      <header class="nbk-cover"><i class="nbk-ic"><icon :n="section"></icon></i><div><h2>{{book}}</h2><small>{{cards.length>1?fa(cards.length)+' بخش':''}}</small></div></header>
      <nav class="nbk-sheet" :aria-label="'بخش‌های '+book"><span class="nbk-rings" aria-hidden="true"></span>
        <router-link v-for="(c,n) in cards" :key="c[0]" class="nbk-row" :to="'/'+section+'/'+c[0]"><i class="nbk-tab" aria-hidden="true"></i><span class="grow"><b>{{c[1]}}</b><small>{{c[2]}}</small></span><em>{{fa(n+1)}}</em></router-link>
      </nav>
    </section>
  </div>
</template>
