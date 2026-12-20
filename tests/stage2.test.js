import './helpers/setup.js'
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { db, setDb } from '../src/services/db.js'
import { emptyData } from '../src/services/seed.js'
import { auth } from '../src/services/auth.js'
import { load, stash, toStorageError } from '../src/services/storage.js'
import { createRecord, updateRecord, patchRecord, removeRecord, createChild, updateChild, find } from '../src/services/records.js'
import { occursOn } from '../src/services/recurrence.js'
import { planItems } from '../src/services/plan.js'
import { areaProgress } from '../src/services/progress.js'
import { repositoryFor, setDataAdapter, selectAdapterFromConfig, getDataAdapter, settingsRepository } from '../src/services/repositories/index.js'
import { localAdapter } from '../src/services/repositories/localAdapter.js'
import { createApiAdapter } from '../src/services/api/apiAdapter.js'
import { apiRequest, setUnauthorizedHandler } from '../src/services/api/client.js'
import { setConfigOverride } from '../src/services/config.js'
import { hydrate, tableRows, clearRemote } from '../src/services/dataStore.js'
import { isValidIso, isValidTime } from '../src/utils/validation.js'

const D = '2030-05-10'
beforeEach(() => { setConfigOverride({}); clearRemote(); setDataAdapter(localAdapter); setDb(emptyData()) })
const login = () => { const p = '09170000042'; try { auth.verify(p, auth.requestCode(p, 'register', { name: 'ت' })) } catch { auth.verify(p, auth.requestCode(p, 'login')) } }

/* ---- ذخیره‌سازی ---- */
test('شکست ذخیره (حافظه پر) خطای STORAGE_QUOTA می‌دهد و داده به حالت قبل برمی‌گردد', () => {
  login()
  createRecord('tasks', { domain: 'personal', title: 'قبلی', status: 'todo' })
  const real = globalThis.localStorage.setItem
  globalThis.localStorage.setItem = () => { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e }
  try {
    assert.throws(() => createRecord('tasks', { domain: 'personal', title: 'جدید', status: 'todo' }), e => e.code === 'STORAGE_QUOTA' && e.status === 507)
    assert.equal(db.tasks.length, 1, 'تغییر ناموفق نباید در حافظه بماند')
    assert.throws(() => updateRecord('tasks', db.tasks[0].id, { title: 'تغییر' }), e => e.code === 'STORAGE_QUOTA')
    assert.equal(db.tasks[0].title, 'قبلی')
  } finally { globalThis.localStorage.setItem = real }
  assert.doesNotThrow(() => createRecord('tasks', { domain: 'personal', title: 'بعد از رفع', status: 'todo' }))
  auth.logout()
})
test('خطاهای Security و ناشناخته نگاشت می‌شوند؛ داده خراب پاک نمی‌شود', () => {
  assert.equal(toStorageError({ name: 'SecurityError' }).code, 'STORAGE_DENIED')
  assert.equal(toStorageError({ code: 22 }).code, 'STORAGE_QUOTA')
  assert.equal(toStorageError(new Error('x')).code, 'STORAGE_ERROR')
  globalThis.localStorage.setItem('k1', '{bad json')
  assert.equal(load('k1'), null)
  assert.equal(globalThis.localStorage.getItem('k1-corrupt'), '{bad json')
  stash('k2', { a: 1 }); assert.deepEqual(load('k2'), { a: 1 }); assert.equal(load('نیست'), null)
})

/* ---- تاریخ و ساعت ---- */
test('تاریخ و ساعت نامعتبر ثبت نمی‌شود', () => {
  assert.equal(isValidIso('2030-02-30'), false); assert.equal(isValidIso('2030-13-01'), false); assert.equal(isValidIso('abc'), false); assert.equal(isValidIso(20300101), false); assert.equal(isValidIso(D), true)
  assert.equal(isValidTime('24:00'), false); assert.equal(isValidTime('9:00'), false); assert.equal(isValidTime('09:60'), false); assert.equal(isValidTime('23:59'), true)
  assert.throws(() => createRecord('tasks', { domain: 'personal', title: 'x', due: '2030-02-30' }), e => e.code === 'VAL-04')
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: 'نامعتبر' }), e => e.code === 'VAL-04')
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '25:00', end: '26:00' }), e => e.code === 'VAL-05')
  assert.equal(db.events.length, 0)
})
test('بازهٔ معکوس و عبور از نیمه‌شب با پیام روشن رد می‌شود (سیاست MVP)', () => {
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '23:00', end: '01:00' }), e => e.code === 'VAL-03' && /نیمه‌شب/.test(e.message))
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '10:00', end: '10:00' }), e => e.code === 'VAL-03')
  const cid = createRecord('courses', { title: 'د', color: '#000' })
  assert.throws(() => createRecord('exams', { courseId: cid, title: 'x', date: D, start: '23:00', duration: 120 }), e => e.code === 'VAL-03')
  assert.throws(() => createRecord('exams', { courseId: cid, title: 'x', date: D, start: '10:00', duration: NaN }), e => e.status === 422)
  assert.doesNotThrow(() => createRecord('events', { domain: 'work', title: 'ok', date: D, start: '22:00', end: '23:59' }))
})
test('زمان NaN از بررسی تداخل عبور نمی‌کند', async () => {
  const { checkConflict } = await import('../src/services/conflict.js')
  assert.throws(() => checkConflict({ key: 'x', kind: 'date', date: D, s: NaN, e: 60 }), e => e.status === 422)
  assert.throws(() => checkConflict({ key: 'x', kind: 'date', date: D, s: 100, e: 50 }), e => e.status === 422)
})

/* ---- ویرایش با شناسهٔ نامعتبر ---- */
test('ویرایش با شناسهٔ ناموجود چیزی ثبت نمی‌کند و رکوردهای دیگر را تغییر نمی‌دهد', () => {
  const keep = createRecord('tasks', { domain: 'personal', title: 'سالم', status: 'todo' })
  const before = JSON.stringify(db)
  for (const fn of [
    () => updateRecord('tasks', 777, { title: 'x' }), () => patchRecord('tasks', 777, { status: 'done' }), () => removeRecord('tasks', 777)])
    assert.throws(fn, e => e.status === 404)
  assert.equal(JSON.stringify(db), before); assert.equal(find('tasks', keep).title, 'سالم')
})
test('ویرایش جلسه/سؤال ناموجود خطای ۴۰۴ می‌دهد و آرایه را آلوده نمی‌کند', () => {
  const lid = createRecord('learning', { domain: 'work', title: 'ل', sessions: [], questions: [] })
  const sid = createChild(lid, 'sessions', { date: D, start: '10:00', duration: 30, status: 'todo' })
  assert.throws(() => updateChild(lid, 'sessions', 5555, { date: D, start: '12:00', duration: 30 }), e => e.status === 404)
  assert.throws(() => updateChild(lid, 'questions', 5555, { text: 'x' }), e => e.status === 404)
  assert.throws(() => createChild(9999, 'sessions', { date: D, start: '10:00', duration: 30 }), e => e.status === 404)
  const l = find('learning', lid)
  assert.equal(l.sessions.length, 1); assert.equal(l.sessions[0].id, sid); assert.equal(l.questions.length, 0)
  assert.equal(Object.keys(l.sessions).length, 1)
})
test('create و update جدا هستند: سؤال بدون متن رد و پاسخ‌دادن وضعیت را عوض می‌کند', () => {
  const lid = createRecord('learning', { domain: 'work', title: 'ل', sessions: [], questions: [] })
  assert.throws(() => createChild(lid, 'questions', { text: '  ' }), e => e.status === 422)
  const qid = createChild(lid, 'questions', { text: 'چرا؟', answer: '' })
  assert.equal(find('learning', lid).questions[0].status, 'open')
  updateChild(lid, 'questions', qid, { answer: 'چون' })
  assert.equal(find('learning', lid).questions[0].status, 'answered')
})

/* ---- تکرار و تداخل ---- */
test('قاعدهٔ تکرار: هفتگی با شروع/پایان اعتبار، سالانه، تک‌بار', () => {
  const wk = { kind: 'weekly', day: 0, from: '2030-05-01', until: '2030-05-31' } // شنبه
  assert.equal(occursOn(wk, '2030-05-04'), true)   // شنبه
  assert.equal(occursOn(wk, '2030-04-27'), false)  // قبل از شروع
  assert.equal(occursOn(wk, '2030-06-01'), false)  // بعد از پایان
  assert.equal(occursOn(wk, '2030-05-05'), false)  // یکشنبه
  assert.equal(occursOn({ kind: 'yearly', date: '2025-06-15' }, '2024-06-15'), false)
})
test('تقویم و تداخل یک منطق دارند: کلاس خارج از بازهٔ اعتبار هم نمایش ندارد هم تداخل', () => {
  const cid = createRecord('courses', { title: 'د', color: '#000' })
  createRecord('classes', { courseId: cid, day: 0, start: '08:00', end: '10:00', from: '2030-05-01', until: '2030-05-31' })
  assert.equal(planItems('2030-05-04', '2030-05-04').filter(i => i.type === 'class').length, 1)
  assert.equal(planItems('2030-06-01', '2030-06-30').filter(i => i.type === 'class').length, 0)
  assert.doesNotThrow(() => createRecord('classes', { courseId: cid, day: 0, start: '09:00', end: '11:00', from: '2030-07-01', until: '2030-08-30' }))
  assert.throws(() => createRecord('classes', { courseId: cid, day: 0, start: '09:00', end: '11:00', from: '2030-05-20', until: '2030-06-30' }), e => e.status === 409)
  assert.throws(() => createRecord('classes', { courseId: cid, day: 0, start: '08:00', end: '09:00', from: '2030-06-30', until: '2030-05-01' }), e => e.status === 422)
})
test('رویداد سالانه با رویداد تک‌بار در همان روز شمسی تداخل می‌کند', () => {
  createRecord('events', { domain: 'personal', title: 'تولد', date: '2025-06-15', yearly: '1', start: '10:00', end: '11:00', status: 'planned' })
  assert.throws(() => createRecord('events', { domain: 'work', title: 'جلسه', date: '2031-06-15', start: '10:30', end: '11:30' }), e => e.status === 409 || e.code === 'CNF-01')
  // روز دیگر
  assert.doesNotThrow(() => createRecord('events', { domain: 'work', title: 'جلسه۲', date: '2031-06-17', start: '10:30', end: '11:30' }))
})
test('کلاس هفتگی با رویداد روز مشخص تداخل می‌کند اما تاریخ گذشته مانع ویرایش نیست', () => {
  const cid = createRecord('courses', { title: 'د', color: '#000' })
  const day = (new Date(2030, 4, 10, 12).getDay() + 1) % 7
  createRecord('classes', { courseId: cid, day, start: '08:00', end: '10:00' })
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '09:00', end: '09:30' }), e => e.status === 409)
  assert.doesNotThrow(() => createRecord('events', { domain: 'work', title: 'گذشته', date: '2020-05-08', start: '09:00', end: '09:30' }))
})

/* ---- داشبورد ---- */
test('پیشرفت حوزهٔ تحصیلی: تکلیف، امتحان، پروژه و مطالعه یک‌بار شمرده می‌شوند', () => {
  const cid = createRecord('courses', { title: 'د', color: '#000' })
  createRecord('assignments', { courseId: cid, title: 'ت۱', due: D, status: 'done' })
  createRecord('assignments', { courseId: cid, title: 'ت۲', due: D, status: 'todo' })
  createRecord('exams', { courseId: cid, title: 'ا', date: D, status: 'done' })
  createRecord('projects', { domain: 'academic', title: 'پ', status: 'delivered' })
  createRecord('projects', { domain: 'work', title: 'کاری', status: 'done' })
  createRecord('learning', { domain: 'academic', title: 'م', courseId: cid, status: 'learning', sessions: [], questions: [] })
  assert.deepEqual(areaProgress('academic'), { total: 5, done: 3, open: 2, pct: 60 })
  assert.deepEqual(areaProgress('work'), { total: 1, done: 1, open: 0, pct: 100 })
  assert.deepEqual(areaProgress('personal'), { total: 0, done: 0, open: 0, pct: 0 })
})
test('پیشرفت: بایگانی‌شده حساب نمی‌شود و کلاس/رویداد/مهارت وارد فرمول نیستند', () => {
  const id = createRecord('tasks', { domain: 'personal', title: 'a', status: 'done' })
  createRecord('tasks', { domain: 'personal', title: 'b', status: 'todo' })
  const old = createRecord('tasks', { domain: 'personal', title: 'قدیمی', status: 'todo' })
  patchRecord('tasks', old, { archivedAt: '2030-01-01T00:00:00Z' })
  createRecord('events', { domain: 'personal', title: 'e', date: D, status: 'planned' })
  createRecord('skills', { title: 's', status: 'learned' })
  assert.deepEqual(areaProgress('personal'), { total: 2, done: 1, open: 1, pct: 50 }); void id
})

/* ---- Adapter و تنظیمات محیطی ---- */
test('انتخاب Adapter از تنظیمات محیطی: local پیش‌فرض، api با VITE_DATA_MODE', () => {
  assert.equal(selectAdapterFromConfig(), localAdapter)
  setConfigOverride({ dataMode: 'api' })
  assert.notEqual(selectAdapterFromConfig(), localAdapter)
  assert.equal(typeof getDataAdapter().getAll, 'function')
})
test('هر دو Adapter یک رابط و یک قالب خطا دارند', async () => {
  const api = createApiAdapter()
  assert.deepEqual(Object.keys(localAdapter).sort(), Object.keys(api).sort())
  const errShape = e => typeof e.status === 'number' && typeof e.code === 'string' && typeof e.message === 'string'
  await assert.rejects(localAdapter.update('tasks', 12345, {}), errShape)
  setConfigOverride({ apiBaseUrl: '' })
  await assert.rejects(api.getAll('tasks'), errShape)
})
test('settings و رنگ روز از طریق repository ذخیره می‌شوند و ورودی نامعتبر رد می‌شود', async () => {
  await settingsRepository.update({ dueDays: 5 })
  assert.equal((await settingsRepository.get()).dueDays, 5)
  await assert.rejects(settingsRepository.update({ dueDays: 99 }), e => e.field === 'dueDays')
  await settingsRepository.setDayColor(D, '#fff'); assert.equal((await settingsRepository.getDayColors())[D], '#fff')
  await settingsRepository.setDayColor(D, null); assert.deepEqual(await settingsRepository.getDayColors(), {})
  await assert.rejects(settingsRepository.setDayColor('bad', '#fff'), e => e.code === 'VAL-04')
})
test('patch فقط فیلدهای داده‌شده را عوض می‌کند', async () => {
  const t = await repositoryFor('tasks').create({ domain: 'personal', title: 'الف', status: 'todo', due: D })
  const p = await repositoryFor('tasks').patch(t.id, { status: 'done' })
  assert.equal(p.status, 'done'); assert.equal(p.title, 'الف'); assert.equal(p.due, D)
})

/* ---- کلاینت API ---- */
const resp = (status, body, raw) => async () => ({ ok: status < 400, status, text: async () => raw !== undefined ? raw : JSON.stringify(body) })
const base = { baseUrl: 'https://api.test' }
test('۴۰۱ هندلر نشست را صدا می‌زند', async () => {
  let called = 0; setUnauthorizedHandler(() => { called++ })
  await assert.rejects(apiRequest('/x', { ...base, fetchImpl: resp(401, {}) }), e => e.status === 401 && e.code === 'UNAUTHORIZED')
  assert.equal(called, 1); setUnauthorizedHandler(null)
})
test('پاسخ نامعتبر، تایم‌اوت، شبکه و هدر توکن', async () => {
  await assert.rejects(apiRequest('/x', { ...base, fetchImpl: resp(200, null, '<html>') }), e => e.code === 'INVALID_RESPONSE')
  await assert.rejects(apiRequest('/x', { ...base, fetchImpl: resp(500, null, 'boom') }), e => e.status === 500 && e.code === 'HTTP_500')
  await assert.rejects(apiRequest('/x', { ...base, timeoutMs: 20, fetchImpl: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('a'), { name: 'AbortError' })))) }), e => e.code === 'TIMEOUT')
  await assert.rejects(apiRequest('/x', { ...base, fetchImpl: async () => { throw new TypeError('fail') } }), e => e.code === 'NETWORK')
  let seen; await apiRequest('/x', { ...base, token: 'abc', body: { a: 1 }, method: 'POST', fetchImpl: async (u, o) => { seen = o; return { ok: true, status: 204, text: async () => '' } } })
  assert.equal(seen.headers.Authorization, 'Bearer abc'); assert.equal(seen.headers['Content-Type'], 'application/json'); assert.equal(seen.body, '{"a":1}')
})
test('Adapter API ساختار نامعتبر پاسخ را رد می‌کند و ۴۰۴ getById را null می‌کند', async () => {
  const mk = r => createApiAdapter(async () => r)
  await assert.rejects(mk({}).getAll('tasks'), e => e.code === 'INVALID_RESPONSE')
  await assert.rejects(mk([]).create('tasks', {}), e => e.code === 'INVALID_RESPONSE')
  const nf = createApiAdapter(async () => { const e = new Error('x'); e.status = 404; throw e })
  assert.equal(await nf.getById('tasks', 1), null)
})
test('حالت api: hydrate داده را از Adapter می‌خواند و بعد از نوشتن تازه می‌کند', async () => {
  const store = { tasks: [{ id: 1, title: 'از سرور', domain: 'work', status: 'todo' }] }
  const calls = []
  setDataAdapter({
    getAll: async t => { calls.push('getAll:' + t); return (store[t] || []).map(x => ({ ...x })) },
    getSettings: async () => ({ dueDays: 4 }), getDayColors: async () => ({}),
    create: async (t, p) => { const r = { ...p, id: 2 }; store[t].push(r); return r }
  })
  setConfigOverride({ dataMode: 'api' })
  await hydrate()
  assert.equal(tableRows('tasks').length, 1); assert.equal(tableRows('tasks')[0].title, 'از سرور')
  await repositoryFor('tasks').create({ title: 'جدید', domain: 'work', status: 'todo' })
  assert.equal(tableRows('tasks').length, 2, 'بعد از create حافظهٔ نهان تازه شود')
  setConfigOverride({}); clearRemote()
})

/* ---- پیشرفت اسکرول و محتوای عمومی ---- */
import { progressOf } from '../src/utils/scroll.js'
import { NAV, HOME, DIMENSIONS, GUIDE, ABOUT, PHONE } from '../src/constants/siteContent.js'
import { CONTACT } from '../src/constants/contact.js'
test('پیشرفت اسکرول بین ۰ و ۱ می‌ماند و با پایین‌آمدن بخش زیاد می‌شود', () => {
  assert.equal(progressOf(2000, 800, 900), 0)
  assert.equal(progressOf(-2000, 800, 900), 1)
  const a = progressOf(600, 800, 900), b = progressOf(300, 800, 900)
  assert.ok(a > 0 && b > a && b <= 1)
})
test('منوی عمومی چهار مقصد دارد و محتوای صفحه‌ها خالی یا ساختگی نیست', () => {
  assert.deepEqual(NAV.map(n => n.to), ['/#home', '/#about', '/#guide', '/#contact'])
  assert.equal(DIMENSIONS.length, 3); assert.equal(HOME.guide.steps.length, 4); assert.equal(HOME.contact.items.length, 3); assert.equal(PHONE.areas.length, 3)
  assert.ok(GUIDE.length >= 3 && ABOUT.length >= 3)
  assert.ok([...GUIDE, ...ABOUT].every(x => x.h && x.p))
  assert.deepEqual(Object.keys(CONTACT).sort(), ['address', 'email', 'phone'])
})
