<script>
import { ICONS } from '../../constants/icons.js'

export default {
  props: ['n'],
  setup: () => ({ ICONS })
}
</script>

<template>
  <svg viewBox="0 0 24 24" aria-hidden="true" v-html="ICONS[n]"></svg>
</template>
