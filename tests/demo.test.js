import './helpers/setup.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { db, session, users } from '../src/services/db.js'
import { auth } from '../src/services/auth.js'
import { isDemoUser, getCurrentUser } from '../src/services/userService.js'
import { createRecord } from '../src/services/records.js'
import { DEMO_PHONE, ADMIN_PHONE } from '../src/constants/app.js'

test('ورود آزمایشی بدون OTP، با داده نمونه و فقط برای حساب نمایشی', () => {
  auth.startDemo()
  assert.equal(session.phone, DEMO_PHONE); assert.equal(isDemoUser(), true)
  assert.equal(getCurrentUser().role, 'user')
  assert.ok(db.courses.length >= 3)
  auth.logout()
  assert.equal(isDemoUser(), false); assert.equal(db.courses.length, 0)
})
test('حساب آزمایشی نه شماره‌اش عوض می‌شود نه حذف؛ ولی بازنشانی می‌شود', () => {
  auth.startDemo()
  assert.throws(() => auth.changePhone('09150000009'), e => e.code === 'DEMO-03')
  assert.throws(() => auth.deleteAccount(), e => e.code === 'DEMO-03')
  assert.ok(users.some(u => u.phone === DEMO_PHONE))
  const n = db.tasks.length
  createRecord('tasks', { domain: 'personal', title: 'تغییر من', status: 'todo' })
  assert.equal(db.tasks.length, n + 1)
  auth.resetDemo()
  assert.equal(db.tasks.length, n, 'بازنشانی باید داده نمونه را به حالت اول برگرداند')
  auth.logout()
})
test('داده آزمایشی با داده حساب واقعی قاطی نمی‌شود', () => {
  const p = '09190000077'
  auth.verify(p, auth.requestCode(p, 'register', { name: 'واقعی' }))
  createRecord('tasks', { domain: 'personal', title: 'فقط واقعی', status: 'todo' })
  auth.logout()
  auth.startDemo()
  assert.ok(!db.tasks.some(t => t.title === 'فقط واقعی'))
  auth.logout()
})
test('بازنشانی برای حساب غیرآزمایشی رد می‌شود و ورود مدیر از مسیر آزمایشی ممکن نیست', () => {
  const p = '09190000078'
  auth.verify(p, auth.requestCode(p, 'register', { name: 'ب' }))
  assert.throws(() => auth.resetDemo(), e => e.code === 'DEMO-02')
  auth.logout()
  auth.startDemo()
  assert.notEqual(session.phone, ADMIN_PHONE); assert.notEqual(getCurrentUser().role, 'admin')
  auth.logout()
})
