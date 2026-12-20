import './helpers/setup.js'
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { setDb, db } from '../src/services/db.js'
import { emptyData } from '../src/services/seed.js'
import { createRecord, updateRecord, removeRecord, find, createChild } from '../src/services/records.js'

beforeEach(() => setDb(emptyData()))
const D = '2030-05-10'

test('ویرایش، فیلدهای دیگر (createdAt، جلسه‌ها) را از بین نمی‌برد', () => {
  const id = createRecord('learning', { domain: 'work', title: 'الف', sessions: [{ id: 1, date: D, start: '10:00', duration: 30 }], questions: [] })
  const before = find('learning', id)
  updateRecord('learning', id, { domain: 'work', title: 'ب' })
  const after = find('learning', id)
  assert.equal(after.title, 'ب'); assert.equal(after.createdAt, before.createdAt); assert.equal(after.sessions.length, 1)
})
test('شناسه‌ها یکتا و افزایشی‌اند', () => {
  const a = createRecord('tasks', { domain: 'personal', title: 'a', status: 'todo' }), b = createRecord('tasks', { domain: 'personal', title: 'b', status: 'todo' })
  assert.ok(b > a)
})
test('ویرایش مورد حذف‌شده خطای قابل‌فهم می‌دهد', () => {
  assert.throws(() => updateRecord('tasks', 9999, { domain: 'personal', title: 'x' }), e => e.status === 404)
})
test('تداخل زمانی رویدادها تشخیص داده می‌شود؛ زمان‌های پشت‌سرهم مجازند', () => {
  createRecord('events', { domain: 'work', title: 'جلسه ۱', date: D, start: '10:00', end: '11:00' })
  assert.throws(() => createRecord('events', { domain: 'work', title: 'جلسه ۲', date: D, start: '10:30', end: '11:30' }), e => e.code === 'CNF-01' && e.status === 409)
  assert.doesNotThrow(() => createRecord('events', { domain: 'work', title: 'جلسه ۳', date: D, start: '11:00', end: '12:00' }))
  assert.doesNotThrow(() => createRecord('events', { domain: 'work', title: 'روز دیگر', date: '2030-05-11', start: '10:30', end: '11:30' }))
})
test('ساعت پایان باید بعد از شروع باشد و شروع بدون پایان پذیرفته نمی‌شود', () => {
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '12:00', end: '11:00' }), e => e.code === 'VAL-03')
  assert.throws(() => createRecord('events', { domain: 'work', title: 'x', date: D, start: '12:00', end: '' }), e => e.code === 'VAL')
})
test('رویداد لغوشده با تداخل مشکلی ندارد', () => {
  createRecord('events', { domain: 'work', title: 'الف', date: D, start: '10:00', end: '11:00' })
  assert.doesNotThrow(() => createRecord('events', { domain: 'personal', title: 'ب', date: D, start: '10:00', end: '11:00', status: 'cancelled' }))
})
test('کلاس هفتگی با امتحان همان روز تداخل دارد', () => {
  const cid = createRecord('courses', { title: 'درس', color: '#2B4C9B' })
  const wd = new Date(2030, 4, 10, 12).getDay(), day = (wd + 1) % 7
  createRecord('classes', { courseId: cid, day, start: '08:00', end: '10:00' })
  assert.throws(() => createRecord('exams', { courseId: cid, title: 'امتحان', date: D, start: '09:00', duration: 60, status: 'upcoming' }), e => e.status === 409)
})
test('مدت امتحان و جلسه باید مثبت باشد', () => {
  const cid = createRecord('courses', { title: 'درس', color: '#2B4C9B' })
  assert.throws(() => createRecord('exams', { courseId: cid, title: 'x', date: D, start: '09:00', duration: 0 }), e => e.status === 422)
  const lid = createRecord('learning', { domain: 'work', title: 'ل', sessions: [], questions: [] })
  assert.throws(() => createChild(lid, 'sessions', { date: D, start: '10:00', duration: 0 }), e => e.status === 422)
})
test('منبع بدون فایل و لینک یا با لینک نامعتبر رد می‌شود', () => {
  assert.throws(() => createRecord('resources', { domain: 'work', title: 'x' }), e => e.status === 422)
  assert.throws(() => createRecord('resources', { domain: 'work', title: 'x', url: 'javascript:alert(1)' }), e => e.status === 422)
  assert.doesNotThrow(() => createRecord('resources', { domain: 'work', title: 'x', url: 'https://example.com' }))
})
test('درس تکراری پذیرفته نمی‌شود', () => {
  createRecord('courses', { title: 'ریاضی', color: '#2B4C9B' })
  assert.throws(() => createRecord('courses', { title: ' ریاضی ', color: '#2B4C9B' }), e => e.status === 422)
})
test('حذف درس، کلاس و امتحان و تکلیف وابسته را پاک و ارجاع پروژه را خالی می‌کند', () => {
  const cid = createRecord('courses', { title: 'درس', color: '#2B4C9B' })
  createRecord('classes', { courseId: cid, day: 0, start: '08:00', end: '09:00' })
  createRecord('assignments', { courseId: cid, title: 'تمرین', due: D, status: 'todo' })
  const pid = createRecord('projects', { domain: 'academic', title: 'پروژه', courseId: cid })
  removeRecord('courses', cid)
  assert.equal(db.classes.length, 0); assert.equal(db.assignments.length, 0)
  assert.equal(find('projects', pid).courseId, '')
})
test('حذف پروژه، ارجاع وظیفه‌ها را خالی می‌کند و خود وظیفه‌ها می‌مانند', () => {
  const pid = createRecord('projects', { domain: 'work', title: 'پ' })
  const tid = createRecord('tasks', { domain: 'work', title: 'و', projectId: pid, status: 'todo' })
  removeRecord('projects', pid)
  assert.equal(find('tasks', tid).projectId, '')
})
