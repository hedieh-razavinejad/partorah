import './helpers/setup.js'
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { setDb } from '../src/services/db.js'
import { emptyData } from '../src/services/seed.js'
import { repositoryFor, setDataAdapter, getDataAdapter } from '../src/services/repositories/index.js'
import { localAdapter } from '../src/services/repositories/localAdapter.js'
import { createApiAdapter } from '../src/services/api/apiAdapter.js'
import { apiRequest, ApiError, isApiConfigured } from '../src/services/api/client.js'

beforeEach(() => { setDb(emptyData()); setDataAdapter(localAdapter) })

test('قرارداد repository: create / getAll / getById / update / remove', async () => {
  const repo = repositoryFor('tasks')
  const created = await repo.create({ domain: 'personal', title: 'الف', status: 'todo' })
  assert.ok(created.id)
  assert.equal((await repo.getAll()).length, 1)
  assert.equal((await repo.getById(created.id)).title, 'الف')
  const upd = await repo.update(created.id, { ...created, title: 'ب' })
  assert.equal(upd.title, 'ب')
  await repo.remove(created.id)
  assert.equal((await repo.getAll()).length, 0)
  assert.equal(await repo.getById(created.id), null)
})
test('خطای اعتبارسنجی به‌صورت Promise رد می‌شود و داده ذخیره نمی‌شود', async () => {
  await assert.rejects(repositoryFor('events').create({ domain: 'work', title: 'x', date: '2030-01-01', start: '10:00', end: '09:00' }), e => e.code === 'VAL-03')
  assert.equal((await repositoryFor('events').getAll()).length, 0)
})
test('خروجی repository نسخهٔ کپی است و تغییر آن داده را خراب نمی‌کند', async () => {
  const r = await repositoryFor('tasks').create({ domain: 'personal', title: 'الف', status: 'todo' })
  r.title = 'دستکاری'
  assert.equal((await repositoryFor('tasks').getById(r.id)).title, 'الف')
})
test('Adapter قابل تعویض است', async () => {
  const calls = []
  setDataAdapter({ getAll: async (t) => { calls.push(t); return [] } })
  assert.deepEqual(await repositoryFor('courses').getAll(), [])
  assert.deepEqual(calls, ['courses'])
  assert.notEqual(getDataAdapter(), localAdapter)
})
test('Adapter API درخواست‌های REST درست می‌سازد', async () => {
  const calls = []
  const a = createApiAdapter(async (path, opts) => { calls.push([path, opts && opts.method || 'GET']); return (opts && opts.method === 'DELETE') ? null : (path === '/tasks' && !(opts && opts.method) ? [] : { id: 5 }) })
  await a.getAll('tasks'); await a.getById('tasks', 5); await a.create('tasks', {}); await a.update('tasks', 5, {}); await a.patch('tasks', 5, {}); await a.remove('tasks', 5)
  assert.deepEqual(calls, [['/tasks', 'GET'], ['/tasks/5', 'GET'], ['/tasks', 'POST'], ['/tasks/5', 'PUT'], ['/tasks/5', 'PATCH'], ['/tasks/5', 'DELETE']])
  await assert.rejects(a.getAll('nope'))
})
test('کلاینت API بدون تنظیم سرور، خطای روشن می‌دهد (وانمود نمی‌کند)', async () => {
  assert.equal(isApiConfigured(), false)
  await assert.rejects(apiRequest('/tasks'), e => e instanceof ApiError && e.code === 'API_NOT_CONFIGURED')
})
test('کلاینت API خطای سرور و شبکه را نرمال می‌کند', async () => {
  const mk = (status, body) => async () => ({ ok: status < 400, status, text: async () => JSON.stringify(body) })
  await assert.rejects(apiRequest('/x', { baseUrl: 'https://api.test', fetchImpl: mk(422, { code: 'VAL', message: 'نامعتبر', field: 'title' }) }), e => e.status === 422 && e.field === 'title' && e.message === 'نامعتبر')
  await assert.rejects(apiRequest('/x', { baseUrl: 'https://api.test', fetchImpl: async () => { throw new Error('down') } }), e => e.code === 'NETWORK')
  const ok = await apiRequest('/x', { baseUrl: 'https://api.test/', query: { a: 1, b: '' }, fetchImpl: async (url) => ({ ok: true, status: 200, text: async () => JSON.stringify({ url }) }) })
  assert.equal(ok.url, 'https://api.test/x?a=1')
})
