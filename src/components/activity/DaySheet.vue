<script>
import { ref, computed } from 'vue'
import { J, toMin, fromMin } from '../../utils/date.js'
import { fail } from '../../utils/errors.js'
import { occasionOf } from '../../constants/content.js'
import { logError } from '../../services/logs.js'
import { eventRepository, settingsRepository } from '../../services/repositories/index.js'
import { touch, toast } from '../../composables/useUi.js'
import { plan, dayColors } from '../../composables/useData.js'
import ActivityCard from './ActivityCard.vue'

/* برگهٔ یک روز: توضیح، ساعت و رنگ */
const DAY_COLORS=[['#F4A722','طلایی'],['#EF6C57','مرجانی'],['#12A594','فیروزه‌ای'],['#6C5CE7','بنفش'],['#2F6FED','آبی']];

export default {props:['date'],components:{ActivityCard},
  setup(props){
    const title=ref(''),start=ref(''),color=ref(''),error=ref('');
    const items=computed(()=>plan(props.date,props.date));
    const busy=ref(false);
    const submit=async()=>{
      if(busy.value)return;
      error.value='';busy.value=true;
      try{
        if(!title.value.trim()&&!color.value)throw fail(422,'VAL-01','توضیح کار یا رویداد را بنویسید یا رنگ روز را انتخاب کنید.');
        if(title.value.trim()){
          const end=start.value?fromMin(Math.min(toMin(start.value)+60,1439)):'';
          await eventRepository.create({domain:'personal',title:title.value.trim(),date:props.date,start:start.value,end,status:'planned',color:color.value});
        }
        if(color.value)await settingsRepository.setDayColor(props.date,color.value);
        title.value='';start.value='';touch();toast('ثبت شد');
      }catch(e){error.value=e.message;logError(e)}
      finally{busy.value=false}
    };
    const clear=async()=>{try{await settingsRepository.setDayColor(props.date,null);color.value='';touch()}catch(e){error.value=e.message;logError(e)}};
    return{title,start,color,error,busy,items,submit,clear,J,occasion:occasionOf(props.date),colors:DAY_COLORS,marked:computed(()=>!!dayColors()[props.date])};
  }}
</script>

<template>
  <div class="stack"><div class="hero"><h2>{{J.long(date)}}</h2><div>{{J.full(date)}}</div><div v-if="occasion">{{occasion.title}}</div></div>
    <form @submit.prevent="submit" novalidate><label class="field">کار یا رویداد خود را یادداشت کنید<textarea v-model="title" rows="2" maxlength="120"></textarea></label>
      <label class="field">ساعت (اختیاری، یک ساعته ثبت می‌شود)<input type="time" v-model="start"></label>
      <div class="field">رنگ این روز<div class="swatches"><button type="button" v-for="c in colors" :key="c[0]" :style="{background:c[0]}" :class="{on:color===c[0]}" :aria-label="c[1]" :aria-pressed="color===c[0]" @click="color=c[0]"></button></div></div>
      <p v-if="error" class="error" role="alert">{{error}}</p><button class="btn" :disabled="busy">ثبت</button><button type="button" v-if="marked" class="link" @click="clear">برداشتن رنگ روز</button></form>
    <activity-card v-for="i in items" :key="i.key" :item="i"></activity-card></div>
</template>
