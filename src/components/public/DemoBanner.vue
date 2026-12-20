<script>
import { auth } from '../../services/auth.js'
import { isDemoUser } from '../../services/userService.js'
import { attempt } from '../../composables/useUi.js'

export default {
  setup(){
    const reset=()=>attempt(()=>auth.resetDemo(),'داده‌های نمونه به حالت اول برگشت.');
    return{demo:isDemoUser(),reset};
  }}
</script>

<template>
  <div v-if="demo" class="demobar" role="status"><span><b>حالت آزمایشی</b> · داده‌های نمونه، فقط روی همین دستگاه</span><button type="button" @click="reset">بازنشانی</button></div>
</template>
