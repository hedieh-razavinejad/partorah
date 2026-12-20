<script>
import { todayIso } from '../../utils/date.js'
import { useJalaliDate } from '../../composables/useJalaliDate.js'

export default {
  props: ['modelValue', 'required'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const update = v => emit('update:modelValue', v)
    return {
      ...useJalaliDate(() => props.modelValue, update),
      pick: () => update(todayIso()),
      clear: () => update('')
    }
  }
}
</script>

<template>
  <div><button type="button" v-if="!modelValue" class="chip" @click="pick">انتخاب تاریخ</button>
    <div v-else class="three">
      <select :value="parts.d" @change="set('d',$event.target.value)" aria-label="روز"><option v-for="d in 31" :key="d" :value="d">{{fa(d)}}</option></select>
      <select :value="parts.m" @change="set('m',$event.target.value)" aria-label="ماه"><option v-for="(m,i) in MONTHS" :key="m" :value="i+1">{{m}}</option></select>
      <select :value="parts.y" @change="set('y',$event.target.value)" aria-label="سال"><option v-for="y in years" :key="y" :value="y">{{fa(y)}}</option></select>
    </div><button type="button" v-if="modelValue&&!required" class="link" @click="clear">حذف تاریخ</button></div>
</template>
