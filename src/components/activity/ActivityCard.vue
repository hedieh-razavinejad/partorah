<script>
import { fa, J } from '../../utils/date.js'
import { PRIORITY, DOMAIN, TYPE } from '../../constants/options.js'
import { togglePlan } from '../../services/plan.js'
import { attempt, openItem } from '../../composables/useUi.js'
import Icon from '../common/AppIcon.vue'

export default {props:['item','show-date'],components:{Icon},
  setup:()=>({TYPE,DOMAIN,PRIORITY,J,fa,openItem,toggle:i=>attempt(()=>togglePlan(i))})}
</script>

<template>
  <div class="row" :class="{done:item.done}">
    <button v-if="item.checkable" class="check" :class="{on:item.done}" :aria-pressed="item.done" aria-label="انجام شد" @click="toggle(item)"><icon v-if="item.done" n="check"></icon></button>
    <span v-else class="stripe" :style="{background:item.color}"></span>
    <button class="grow" @click="openItem(item)"><div class="t">{{item.title}}</div>
      <small><span v-if="showDate">{{J.long(item.date)}} · </span><span v-if="item.start">{{fa(item.start)}} تا {{fa(item.end)}}</span><span v-else>تمام‌روز</span><span v-if="item.place"> · {{item.place}}</span></small></button>
    <span class="tags"><span class="tag" :class="item.domain">{{TYPE[item.type]}}</span><small v-if="item.priority==='high'" class="hot">مهم</small></span></div>
</template>
