<script>
import { fa, J, toMin, fromMin } from '../../utils/date.js'
import { ui, openForm } from '../../composables/useUi.js'
import Icon from '../common/AppIcon.vue'

/* دکمهٔ + نوار پایین و دکمهٔ «افزودن» تقویم */

export default {components:{Icon},
  setup(){
    const at=ui.sheet||{};
    const pick=(table,domain)=>{

      const preset={};
      if(at.date){const key={tasks:'due',assignments:'due',projects:'due',events:'date',exams:'date'}[table];if(key)preset[key]=at.date;
        if(table==='events'&&at.start){preset.start=at.start;preset.end=fromMin(Math.min(toMin(at.start)+60,1439))}}
      openForm(table,{domain,preset});
    };
    return{pick,when:at.date?J.long(at.date)+(at.start?' · ساعت '+fa(at.start):''):'',groups:[
      {title:'شخصی',items:[['tasks','personal','کار شخصی','personal'],['events','personal','رویداد','calendar']]},
      {title:'کاری',items:[['tasks','work','وظیفه','work'],['events','work','جلسه','today'],['projects','work','پروژه','folder']]},
      {title:'تحصیلی',items:[['courses',undefined,'درس','academic'],['classes',undefined,'کلاس','repeat'],['assignments',undefined,'تکلیف','check'],['exams',undefined,'امتحان','target']]}]};
  }}
</script>

<template>
  <div class="stack"><p v-if="when" class="hint">برای {{when}}</p><section v-for="g in groups" :key="g.title" class="agroup"><h4>{{g.title}}</h4><div class="addgrid"><button v-for="x in g.items" :key="x[2]" @click="pick(x[0],x[1])"><i><icon :n="x[3]"></icon></i>{{x[2]}}</button></div></section></div>
</template>
