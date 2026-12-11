import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = new URL(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4173').origin
const departure = new Date(Date.now() + 32 * 86400000).toISOString().slice(0, 10)
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: process.platform === 'win32' ? ['--disable-crash-reporter', '--disable-crashpad-for-testing'] : [],
})

try {
  const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block', viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const errors = []
  const reviews = []
  const quoteRequests = []
  page.on('pageerror', error => errors.push(error.message))
  await context.route('**/*', route => {
    const request = route.request()
    const url = new URL(request.url())
    if (/\/rest\/v1\/(public_)?destination_reviews$/.test(url.pathname)) reviews.push(url.pathname)
    if (url.hostname === 'www.kayak.com') return route.fulfill({ contentType: 'text/html', body: '<title>Provider handoff fixture</title>' })
    if (url.origin !== origin) return route.abort()
    if (url.pathname !== '/api/travel-offers') return route.continue()
    if (request.method() === 'POST') quoteRequests.push(request.url())
    return route.fulfill({ json: { onsite: { flights: null, stays: null } } })
  })
  await page.goto(origin + '/travel-offers')
  const language = page.locator('.lang-switcher')
  await language.selectOption('zh')
  await page.locator('html[lang="zh"]').waitFor()
  const chineseHeading = await page.getByRole('heading', { level: 1, name: /机票|航班/ }).innerText()
  await page.reload()
  await page.getByRole('heading', { level: 1, name: chineseHeading }).waitFor()
  assert.equal(await language.inputValue(), 'zh')
  await language.selectOption('en')
  await page.getByRole('heading', { level: 1, name: /Flights/i }).waitFor()

  await page.locator('input[name="origin"]').fill('kul')
  await page.locator('input[name="destination"]').fill('sin')
  await page.locator('input[name="start"]').fill(departure)
  await page.locator('select[name="adults"]').selectOption('2')
  const request = page.waitForRequest(r => r.isNavigationRequest() && new URL(r.url()).hostname === 'www.kayak.com')
  await page.getByRole('button', { name: /KAYAK/i }).click()
  assert.equal(new URL((await request).url()).pathname, '/flights/KUL-SIN/' + departure + '/2adults')
  assert.deepEqual(quoteRequests, [])

  await page.goto(origin + '/country/japan')
  await page.locator('.route-stops-list select').first().waitFor()
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(scrollWidth <= width + 1, 'Country content overflows the ' + width + 'px viewport: ' + scrollWidth)
  }
  assert.equal(await page.getByRole('heading', { name: /travell?er reviews|public reviews/i }).count(), 0)
  await page.goto(origin + '/attraction/mount-bromo')
  await page.getByRole('heading', { level: 1, name: /Mount Bromo/i }).waitFor()
  await page.locator('.hotel-card__name').first().waitFor()
  assert.equal(await page.locator('main a[href="#"]').count(), 0, 'A hotel deal leads back to the same page')
  assert.deepEqual(reviews, [])
  assert.deepEqual(errors, [])
  console.log('Passed: Chinese persisted, guest flight parameters reached the provider, compact route controls fit, and hotel deal links are valid.')
} finally {
  await browser.close()
}
