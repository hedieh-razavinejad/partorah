<script>
import Logo from './AppLogo.vue'

export default {props:['text','action'],emits:['add'],components:{Logo}}
</script>

<template>
  <div class="empty"><logo></logo><p>{{text}}</p><button v-if="action" class="btn" @click="$emit('add')">{{action}}</button></div>
</template>
