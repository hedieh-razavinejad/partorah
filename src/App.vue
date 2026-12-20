<script>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppTopbar from './layouts/AppTopbar.vue'
import AppSplash from './layouts/AppSplash.vue'
import AppSidebar from './layouts/AppSidebar.vue'
import BottomNav from './layouts/BottomNav.vue'
import SheetHost from './layouts/SheetHost.vue'
import DemoBanner from './components/public/DemoBanner.vue'

export default {
  components: { AppTopbar, AppSplash, AppSidebar, BottomNav, SheetHost, DemoBanner },
  setup() {
    const route = useRoute()
    const splash = ref(true)
    /* صفحه‌های عمومی (فرود و ورود) بدون انتظار نمایش داده می‌شوند؛ اسپلش فقط برای ورود به خود برنامه است */
    const router = useRouter()
    onMounted(() => router.isReady().then(() => setTimeout(() => { splash.value = false }, route.meta.bare ? 0 : 1100)))
    /* پس‌زمینهٔ صفحه فقط بعد از محو شدن صفحهٔ قبلی عوض می‌شود تا بین صفحه‌های تیره و روشن ‌ریسه‌ی نور نپرد */
    const syncBg = () => document.documentElement.classList.toggle('pub-bg', !!route.meta.bare)
    onMounted(syncBg)
    watch(splash, syncBg)
    return { route, splash, syncBg }
  }
}
</script>

<template>
  <app-splash v-if="splash"></app-splash>
  <template v-else>
    <app-topbar v-if="!route.meta.bare"></app-topbar>
    <app-sidebar v-if="!route.meta.bare"></app-sidebar>
    <main :class="{inner:!route.meta.bare}"><demo-banner v-if="!route.meta.bare" :key="route.fullPath"></demo-banner><router-view v-slot="{ Component }"><transition name="pg" mode="out-in" @before-enter="syncBg"><div class="page" :key="route.meta.key || route.path"><component :is="Component"></component></div></transition></router-view></main>
    <bottom-nav v-if="!route.meta.bare"></bottom-nav>
    <sheet-host></sheet-host>
  </template>
</template>
