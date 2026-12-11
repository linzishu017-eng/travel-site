import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = new URL(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4173').origin
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: process.platform === 'win32' ? ['--disable-crash-reporter', '--disable-crashpad-for-testing'] : [],
})

try {
  const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12_000)
  const pageErrors = []
  page.on('pageerror', err => pageErrors.push(err.message))
  const requests = []
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/api/generate-itinerary') {
      requests.push(route.request().postDataJSON())
      return route.fulfill({ status: 503, json: { error: 'AI service not configured.' } })
    }
    return route.continue()
  })

  async function openDetails(label) {
    const summary = page.locator('summary').filter({ hasText: label })
    await summary.waitFor({ state: 'visible' })
    const details = summary.locator('..')
    if (await details.getAttribute('open') === null) await summary.click()
    return details
  }

  await page.goto(origin + '/ai-planner?destination=Japan')
  const destination = page.getByRole('textbox', { name: /^Destination/i })
  const style = page.getByRole('combobox', { name: /^Travel style/i })
  assert.equal(await destination.inputValue(), 'Japan')
  await style.selectOption('relaxed')
  await openDetails('Travel preferences on this device')
  await page.getByRole('button', { name: 'Remember these preferences', exact: true }).click()

  // A real reload checks persistence beyond the current React instance.
  await page.reload()
  await openDetails('Travel preferences on this device')
  await style.selectOption('packed')
  const apply = page.getByRole('button', { name: 'Use saved preferences', exact: true })
  await apply.click()
  await page.getByText('Preferences applied.', { exact: true }).waitFor()
  assert.equal(await style.inputValue(), 'relaxed')
  await page.getByRole('button', { name: 'Forget preferences', exact: true }).click()
  await page.reload()
  await openDetails('Travel preferences on this device')
  assert.ok(await apply.count() === 0 || await apply.isDisabled(), 'Forgotten preferences should no longer be available')

  await page.getByRole('spinbutton', { name: /^Number of days/i }).fill('2')
  await page.locator('button.planner-submit-btn').click()
  const fallbackNotice = page.locator('.planner-ai-fallback-note')
  await fallbackNotice.waitFor({ state: 'visible' })
  assert.ok((await fallbackNotice.textContent()).trim(), 'The source of the local plan should be explained')
  assert.ok(requests.some(request => request.destination === 'Japan' && Number(request.days) === 2))
  assert.equal(await page.locator('.planner-day-card').count(), 2)
  const evidence = await openDetails('Route checks and travel sources')
  const firstDay = evidence.locator('summary').filter({ hasText: /^Day 1\b/i })
  await firstDay.click()
  const catalogueNames = requests.at(-1).plannerData.attractions.map(place => place.name)
  const routeText = await firstDay.locator('..').innerText()
  assert.ok(catalogueNames.some(name => routeText.includes(name)), 'A short offline trip should include a retrieved attraction')
  await evidence.locator('summary').filter({ hasText: /^Day 2\b/i }).waitFor()

  // Verify that search remains accessible to a mobile keyboard user.
  await page.setViewportSize({ width: 390, height: 844 })
  const search = page.getByRole('combobox', { name: 'Search countries and attractions', exact: true })
  await search.fill('Japan')
  await page.getByRole('option', { name: /Japan/i }).first().waitFor()
  await search.press('ArrowDown')
  await search.press('Enter')
  await page.waitForURL(url => url.pathname === '/country/japan')
  assert.deepEqual(pageErrors, [], 'No uncaught application errors')
  console.log('Passed: saved preferences, two-day offline itinerary, route evidence and mobile destination search.')
} finally {
  await browser.close()
}
