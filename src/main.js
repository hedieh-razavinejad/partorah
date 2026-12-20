import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { toast, ui } from './composables/useUi.js'
import { logError } from './services/logs.js'
import { setUnauthorizedHandler } from './services/api/client.js'
import { auth } from './services/auth.js'
import './assets/main.css'
import './assets/theme.css'

const app = createApp(App)
app.config.errorHandler = e => {
  console.error(e)
  logError(e)
  toast((e && e.code && String(e.code).startsWith('STORAGE_') && e.message) || 'مشکلی پیش آمد. دوباره تلاش کنید.')
}
/* پاسخ ۴۰۱ از API: نشست تمام شده است */
setUnauthorizedHandler(() => {
  const to = router.currentRoute.value.fullPath
  ui.expired = true
  auth.logout()
  router.replace({ path: '/login', query: { redirect: to } })
})
app.use(router)
app.mount('#app')
