// Run against a local preview configured with a test Supabase URL and anon key.
// This test intercepts every external request and never contacts Supabase.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = new URL(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4173').origin
const user = {
  id: '882b6dd3-ed06-4a75-8ba8-47ff65609917',
  aud: 'authenticated', role: 'authenticated', email: 'fixture@example.invalid',
  app_metadata: { provider: 'email' }, user_metadata: {},
}
const now = Math.floor(Date.now() / 1000)
const token = [
  { alg: 'HS256', typ: 'JWT' },
  { sub: user.id, aud: 'authenticated', role: 'authenticated', exp: now + 3600, iat: now },
].map(part => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.') + '.c2FtcGxl'
const session = {
  access_token: token, token_type: 'bearer', refresh_token: 'test-refresh-token',
  expires_in: 3600, expires_at: now + 3600, user,
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || undefined })
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
  const page = await context.newPage()
  page.setDefaultTimeout(12_000)
  let storedNote = null
  const requests = []
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('dialog', dialog => dialog.accept())

  await context.route('**/*', route => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin === origin) return route.continue()
    if (!/^\/(rest|auth)\/v1\//.test(url.pathname)) return route.abort()
    const json = (body, status = 200) => route.fulfill({
      status, json: body, headers: {
        'access-control-allow-origin': origin, 'access-control-allow-headers': '*',
        'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS',
      },
    })
    if (request.method() === 'OPTIONS') return json(null)
    if (url.pathname === '/auth/v1/token') return json(session)
    if (url.pathname === '/auth/v1/user') return json(user)
    const table = url.pathname.split('/').at(-1)
    requests.push({ table, method: request.method(), query: url.searchParams, auth: request.headers().authorization })
    if (table === 'profiles') return json({ role: 'user' })
    if (table !== 'destination_notes') return json([])
    if (request.method() === 'GET') return json(storedNote ? [storedNote] : [])
    if (request.method() === 'DELETE') storedNote = null
    else storedNote = request.postDataJSON()
    return json({ country_slug: 'japan' })
  })

  await page.goto(origin + '/country/japan')
  const panel = page.getByRole('region', { name: 'Your private travel note' })
  await panel.getByRole('link', { name: 'Sign in' }).waitFor()
  assert.equal(await page.getByRole('heading', { name: /traveler reviews|public review/i }).count(), 0)
  assert.equal(requests.some(request => request.table === 'destination_notes'), false)
  await panel.getByRole('link', { name: 'Sign in' }).click()
  await page.locator('#login-email').fill(user.email)
  await page.locator('#login-password').fill('fixture-only')
  await page.locator('.auth-form button[type=submit]').click()
  await page.waitForURL('**/country/japan')

  const field = panel.getByRole('textbox', { name: 'Only you can see this note' })
  await field.fill('Private train reminder')
  await panel.getByRole('button', { name: 'Save private note' }).click()
  await panel.getByText('Saved.', { exact: true }).waitFor()
  assert.deepEqual(storedNote, { country_slug: 'japan', user_id: user.id, body: 'Private train reminder' })
  await page.reload()
  await field.waitFor()
  assert.equal(await field.inputValue(), 'Private train reminder')
  await field.fill('Changed train reminder')
  await panel.getByRole('button', { name: 'Save private note' }).click()
  await panel.getByText('Saved.', { exact: true }).waitFor()
  assert.equal(storedNote.body, 'Changed train reminder')
  await panel.getByRole('button', { name: 'Delete' }).click()
  await panel.getByText('Deleted.', { exact: true }).waitFor()
  assert.equal(storedNote, null)
  assert.equal(await field.inputValue(), '')
  assert.equal(await panel.getByRole('combobox').count(), 0)
  assert.doesNotMatch(await panel.innerText(), /review|rating/i)
  assert.equal(requests.some(request => /^(public_)?destination_reviews$/.test(request.table)), false)
  for (const request of requests.filter(request => request.table === 'destination_notes')) {
    assert.equal(request.auth, 'Bearer ' + token)
    if (request.method !== 'POST') {
      assert.equal(request.query.get('user_id'), 'eq.' + user.id)
      assert.equal(request.query.get('country_slug'), 'eq.japan')
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS: private note sign-in, save, reload, edit and deletion; no public review UI or requests.')
} finally {
  await browser.close()
}
