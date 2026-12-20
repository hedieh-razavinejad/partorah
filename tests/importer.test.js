import './helpers/setup.js'
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { setDb, db } from '../src/services/db.js'
import { emptyData } from '../src/services/seed.js'
import { SAMPLE_TERM, packValid, importSchedule } from '../src/services/importer.js'

beforeEach(() => setDb(emptyData()))
const ok = () => JSON.parse(JSON.stringify({ version: 1, courses: [{ key: 'a', title: 'ریاضی' }], classes: [{ course: 'a', day: 0, start: '08:00', end: '10:00' }], exams: [{ course: 'a', date: '2027-01-10', start: '09:00', duration: 120 }] }))

test('نمونهٔ آمادهٔ ترم معتبر است', () => assert.equal(packValid(SAMPLE_TERM), true))
test('ساختارهای خراب رد می‌شوند', () => {
  assert.equal(packValid(null), false); assert.equal(packValid([]), false); assert.equal(packValid('x'), false)
  assert.equal(packValid({}), false); assert.equal(packValid({ courses: {} }), false)
  const bad = (fn) => { const p = ok(); fn(p); return packValid(p) }
  assert.equal(bad(p => { p.version = 2 }), false)
  assert.equal(bad(p => { p.classes[0].day = 7 }), false)
  assert.equal(bad(p => { p.classes[0].start = '25:00' }), false)
  assert.equal(bad(p => { p.classes[0].end = '07:00' }), false)
  assert.equal(bad(p => { p.classes[0].course = 'zzz' }), false)
  assert.equal(bad(p => { p.exams[0].date = '2027-02-31' }), false)
  assert.equal(bad(p => { p.exams[0].duration = -5 }), false)
  assert.equal(bad(p => { p.courses.push({ key: 'a', title: 'تکراری' }) }), false)
  assert.equal(bad(p => { p.courses[0].title = '  ' }), false)
  assert.equal(packValid(ok()), true)
})
test('وارد کردن دوباره داده تکراری نمی‌سازد', async () => {
  const first = await importSchedule(ok())
  assert.deepEqual([first.courses, first.classes, first.exams], [1, 1, 1])
  const second = await importSchedule(ok())
  assert.deepEqual([second.courses, second.classes, second.exams], [0, 0, 0])
  assert.equal(db.courses.length, 1)
})
test('اطلاعات قبلی حفظ می‌شود و مورد دارای تداخل «ردشد» گزارش می‌شود', async () => {
  const pre = { id: 1, title: 'قبلی', color: '#000' }; db.courses.push(pre)
  const p = ok(); p.classes.push({ course: 'a', day: 0, start: '09:00', end: '11:00' })
  const r = await importSchedule(p)
  assert.equal(db.courses.some(c => c.title === 'قبلی'), true)
  assert.equal(r.classes, 1); assert.equal(r.skipped.length, 1)
})
