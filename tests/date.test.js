import './helpers/setup.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { J, jParts, addDays, weekIndex, toMin, fromMin, latin, fa, MONTHS } from '../src/utils/date.js'

test('تبدیل شمسی ↔ میلادی برای همهٔ روزهای ۱۴۰۰ تا ۱۴۱۰ رفت‌وبرگشت درست است', () => {
  let d = '2021-03-21', n = 0
  while (d < '2032-03-20') {
    const p = jParts(d)
    assert.equal(J.toIso(p.y, p.m, p.d), d, 'ناسازگاری در ' + d)
    d = addDays(d, 1); n++
  }
  assert.ok(n > 4000)
})
test('طول ماه‌ها و سال کبیسه', () => {
  assert.ok(J.toIso(1403, 12, 30), '۱۴۰۳ کبیسه است')
  assert.equal(J.toIso(1404, 12, 30), null, '۱۴۰۴ کبیسه نیست')
  assert.ok(J.toIso(1404, 7, 30) && J.toIso(1404, 1, 31) && J.toIso(1404, 6, 31))
  assert.equal(J.toIso(1404, 8, 31), null)
  assert.equal(MONTHS.length, 12)
})
test('روز هفته: شنبه=۰ ... جمعه=۶', () => {
  assert.equal(weekIndex('2026-12-08'), 3) // سه‌شنبه
  assert.equal(weekIndex('2026-12-05'), 0) // شنبه
  assert.equal(weekIndex('2026-12-11'), 6) // جمعه
})
test('جمع‌وتفریق روز در مرز تغییر ساعت تابستانی یک روز جابه‌جا نمی‌شود', () => {
  assert.equal(addDays('2026-03-08', 1), '2026-03-09')
  assert.equal(addDays('2026-11-01', 1), '2026-11-02')
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
})
test('ساعت و ارقام', () => {
  assert.equal(toMin('08:30'), 510); assert.equal(fromMin(510), '08:30'); assert.equal(fromMin(1439), '23:59')
  assert.equal(latin('۰۹۱۲٣'), '09123'); assert.equal(fa(2027), '۲۰۲۷')
})
test('قالب نمایش از مقدار ذخیره‌شده جداست', () => {
  assert.equal(J.full('2026-03-21'), '۱ فروردین ۱۴۰۵')
  assert.equal(J.long(''), '')
})
