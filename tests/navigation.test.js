import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { isInternalBack, goBack } from '../src/utils/navigation.js'

test('بازگشت از صفحهٔ داخلی به همان صفحهٔ قبلی (باگ تنظیمات → داشبورد)', () => {
  assert.equal(isInternalBack('/profile', '/settings'), true)   // پروفایل → تنظیمات → بازگشت: پروفایل
  assert.equal(isInternalBack('/menu', '/settings'), true)
  assert.equal(isInternalBack('/plan?tab=month', '/academic/exams'), true)
})
test('بازگشت از صفحهٔ ورود، معرفی، خود صفحه یا مقدار نامعتبر → والد منطقی', () => {
  for (const prev of ['/login', '/register', '/welcome', '/', '/about', '/guide', '/contact', null, undefined, '', '//evil.com', 'http://x'])
    assert.equal(isInternalBack(prev, '/settings'), false, String(prev))
  assert.equal(isInternalBack('/settings', '/settings'), false)
  assert.equal(isInternalBack('/settings?x=1', '/settings'), false)
})
const fake = (back, current) => { const calls = []; return { calls, router: { options: { history: { state: { back } } }, currentRoute: { value: { fullPath: current } }, back: () => calls.push('back'), replace: p => calls.push('replace:' + p) } } }
test('goBack: تاریخچه اگر معتبر باشد، وگرنه جایگزینی با مسیر والد (بدون push)', () => {
  let f = fake('/profile', '/settings'); goBack(f.router, '/dashboard'); assert.deepEqual(f.calls, ['back'])
  f = fake(null, '/settings'); goBack(f.router, '/dashboard'); assert.deepEqual(f.calls, ['replace:/dashboard'])
  f = fake('/login', '/settings'); goBack(f.router, '/profile'); assert.deepEqual(f.calls, ['replace:/profile'])
})

/* بررسی ایستای جدول مسیرها: مسیر تکراری، مقصد بازگشتِ ناموجود، ریدایرکت‌های خراب */
const src = fs.readFileSync(new URL('../src/router/index.js', import.meta.url), 'utf8')
const paths = [...src.matchAll(/(?:pub|page)\('([^']+)'/g)].map(m => m[1])
  .concat([...src.matchAll(/\['(\/[a-z]+)',\w+\]/g)].map(m => m[1]))
  .concat([...src.matchAll(/\{path:'(\/[^']*)',(?:redirect|component)/g)].map(m => m[1]))
const matches = (route, target) => new RegExp('^' + route.replace(/:\w+/g, '[^/]+').replace(/\(\.\*\)\*/g, '.*') + '$').test(target)
test('مسیرها تکراری نیستند', () => {
  const real = paths.filter(p => !p.includes('pathMatch'))
  assert.equal(new Set(real).size, real.length, 'مسیر تکراری: ' + real.filter((p, i) => real.indexOf(p) !== i))
})
test('همهٔ مقصدهای back و redirect به مسیر موجود می‌رسند', () => {
  const targets = [...src.matchAll(/back:\s*'([^']+)'/g)].map(m => m[1]).concat([...src.matchAll(/redirect:'([^'?#]+)/g)].map(m => m[1]))
  assert.ok(targets.length > 10)
  for (const t of targets) assert.ok(paths.some(p => matches(p, t)), 'مقصد ناموجود: ' + t)
})
test('همهٔ page-head back در صفحه‌ها به مسیر موجود اشاره می‌کنند', () => {
  const dir = new URL('../src/', import.meta.url)
  const files = ['views/AreasView.vue', 'views/ProfileView.vue', 'views/SettingsView.vue', 'views/AdminView.vue', 'views/WorkResourcesView.vue', 'views/SkillDetailView.vue', 'views/ScheduleView.vue', 'views/PlanningView.vue', 'views/SubscriptionView.vue', 'views/CourseDetailView.vue', 'views/HubView.vue', 'views/VaultView.vue', 'views/ImportPageView.vue']
  for (const f of files) for (const m of fs.readFileSync(new URL(f, dir), 'utf8').matchAll(/ back="(\/[^"]+)"/g))
    assert.ok(paths.some(p => matches(p, m[1])), f + ' → ' + m[1])
})
test('مسیر ۴۰۴ و مسیرهای عمومی و محافظت‌شده تعریف شده‌اند', () => {
  assert.match(src, /pathMatch\(\.\*\)\*/)
  for (const p of ['/', '/welcome', '/login', '/register', '/dashboard', '/settings', '/profile', '/subscription', '/internal/product']) assert.ok(paths.includes(p), p)
  assert.match(src, /!to\.meta\.public&&!user/)
})
