import './helpers/setup.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { db, session, currentUser } from '../src/services/db.js'
import { auth } from '../src/services/auth.js'
import { createRecord } from '../src/services/records.js'
import { DEMO_PHONE } from '../src/constants/app.js'

test('ثبت‌نام، ورود، ماندگاری داده بعد از خروج و ورود مجدد', () => {
  const phone = '09151112233'
  assert.throws(() => auth.requestCode('123', 'login'), e => e.code === 'AUTH-01')
  assert.throws(() => auth.requestCode(phone, 'login'), e => e.code === 'NOT_REGISTERED')
  const code = auth.requestCode(phone, 'register', { name: 'سارا', email: '' })
  assert.throws(() => auth.verify(phone, '000000'), e => e.code === 'AUTH-02')
  auth.verify(phone, code)
  assert.equal(currentUser().name, 'سارا'); assert.equal(session.phone, phone)
  assert.equal(db.tasks.length, 0, 'حساب تازه باید خالی باشد')
  createRecord('tasks', { domain: 'personal', title: 'کار من', status: 'todo' })
  auth.logout()
  assert.ok(!currentUser()); assert.equal(db.tasks.length, 0)
  const code2 = auth.requestCode(phone, 'login')
  auth.verify(phone, code2)
  assert.equal(db.tasks.length, 1); assert.equal(db.tasks[0].title, 'کار من')
  assert.throws(() => auth.requestCode(phone, 'register', { name: 'x' }), e => e.code === 'AUTH-08')
  auth.logout()
})
test('حساب آزمایشی داده نمونه دارد و جدا از حساب‌های واقعی است', async () => {
  // تأخیر ۶۰ ثانیه‌ای ارسال مجدد کد برای همین شماره اعمال نمی‌شود چون شمارهٔ دیگری بوده
  const code = auth.requestCode(DEMO_PHONE, 'login')
  auth.verify(DEMO_PHONE, code)
  assert.ok(db.courses.length >= 3)
  auth.logout()
  assert.equal(db.courses.length, 0)
})
test('پنج کد اشتباه، ورود را موقتاً قفل می‌کند', () => {
  const phone = '09160000001'
  const c = auth.requestCode(phone, 'register', { name: 'الف' })
  for (let i = 0; i < 4; i++) assert.throws(() => auth.verify(phone, '111111'), e => e.code === 'AUTH-02')
  assert.throws(() => auth.verify(phone, '111111'), e => e.code === 'AUTH-05')
  assert.throws(() => auth.requestCode(phone, 'register', { name: 'الف' }), e => e.code === 'AUTH-05')
  void c
})
