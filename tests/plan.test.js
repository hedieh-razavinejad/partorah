import './helpers/setup.js'
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { setDb } from '../src/services/db.js'
import { emptyData, sampleData } from '../src/services/seed.js'
import { createRecord } from '../src/services/records.js'
import { planItems, togglePlan, dayProgress, dueSoon } from '../src/services/plan.js'
import { todayIso, addDays, weekIndex, jParts } from '../src/utils/date.js'

const t = todayIso()
beforeEach(() => setDb(sampleData()))

test('فعالیت‌های هر سه حوزه در برنامه می‌آیند و تکراری نیستند', () => {
  const items = planItems(t, addDays(t, 30))
  const domains = new Set(items.map(i => i.domain))
  assert.deepEqual([...domains].sort(), ['academic', 'personal', 'work'])
  const keys = items.map(i => i.key)
  assert.equal(new Set(keys).size, keys.length, 'کلید تکراری')
})
test('کلاس هفتگی فقط در روز هفتهٔ خودش می‌آید و قابل‌تیک‌زدن نیست', () => {
  const classes = planItems(t, addDays(t, 6)).filter(i => i.type === 'class')
  assert.ok(classes.length >= 3)
  classes.forEach(c => { assert.equal(c.checkable, false); assert.equal(c.done, false) })
})
test('درصد پیشرفت فقط موارد قابل‌علامت‌زدن را می‌شمارد', () => {
  const items = [
    { checkable: false, done: false }, { checkable: false, done: false },
    { checkable: true, done: true }, { checkable: true, done: false }]
  assert.deepEqual(dayProgress(items), { total: 2, done: 1, pct: 50 })
  assert.deepEqual(dayProgress([{ checkable: false }]), { total: 0, done: 0, pct: 0 })
  assert.deepEqual(dayProgress([]), { total: 0, done: 0, pct: 0 })
})
test('تغییر وضعیت در همهٔ نماها دیده می‌شود', () => {
  const a = planItems(t, t).find(i => i.table === 'assignments')
  assert.ok(a && !a.done)
  togglePlan(a)
  assert.equal(planItems(t, t).find(i => i.key === a.key).done, true)
  assert.ok(!dueSoon().some(i => i.key === a.key), 'تکلیف انجام‌شده نباید نزدیک موعد بماند')
  togglePlan(a)
  assert.equal(planItems(t, t).find(i => i.key === a.key).done, false)
})
test('رویداد لغوشده در برنامه نمی‌آید', () => {
  const id = createRecord('events', { domain: 'personal', title: 'لغو', date: t, status: 'cancelled' })
  assert.ok(!planItems(t, t).some(i => i.table === 'events' && i.id === id))
})
test('مورد بدون تاریخ باعث خطا نمی‌شود و در تقویم نمی‌آید', () => {
  const id = createRecord('tasks', { domain: 'personal', title: 'بدون تاریخ', status: 'todo' })
  assert.doesNotThrow(() => planItems(t, addDays(t, 40)))
  assert.ok(!planItems(t, addDays(t, 400)).some(i => i.table === 'tasks' && i.id === id))
})
test('رویداد سالانه (تولد) هر سال در همان روز شمسی تکرار می‌شود', () => {
  const id = createRecord('events', { domain: 'personal', title: 'تولد', date: '2025-06-15', yearly: '1', status: 'planned' })
  const base = jParts('2025-06-15')
  const hits = planItems('2026-01-01', '2026-12-31').filter(i => i.table === 'events' && i.id === id)
  assert.equal(hits.length, 1)
  const p = jParts(hits[0].date)
  assert.equal(p.m + '-' + p.d, base.m + '-' + base.d)
  assert.equal(planItems('2025-01-01', '2025-06-14').filter(i => i.id === id).length, 0, 'قبل از تاریخ شروع نباید بیاید')
})
test('بازهٔ ماه و هفته: همهٔ روزها محاسبه می‌شوند', () => {
  const id = createRecord('tasks', { domain: 'work', title: 'آخر بازه', due: '2030-05-31', status: 'todo' })
  assert.ok(planItems('2030-05-01', '2030-05-31').some(i => i.id === id && i.table === 'tasks'))
  assert.ok(!planItems('2030-06-01', '2030-06-30').some(i => i.id === id && i.table === 'tasks'))
  assert.equal(weekIndex('2030-05-31'), 6)
})
test('پایگاه خالی بدون خطا کار می‌کند', () => {
  setDb(emptyData())
  assert.deepEqual(planItems(t, addDays(t, 30)), [])
  assert.deepEqual(dueSoon(), [])
})
