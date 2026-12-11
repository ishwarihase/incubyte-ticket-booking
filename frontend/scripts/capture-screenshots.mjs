/**
 * Capture the README screenshots from the real running app.
 *
 * Start the backend (port 8000) and `npm run preview` (port 4173) first, then:
 *   node scripts/capture-screenshots.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.env.APP_URL ?? 'http://127.0.0.1:4173'
const OUT = path.resolve(process.cwd(), '..', 'screenshots')
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome'
const EMAIL = process.env.DEMO_EMAIL ?? 'admin@ticketbox.dev'
const PASSWORD = process.env.DEMO_PASSWORD ?? 'Admin@12345'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

await fs.mkdir(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
})

const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
page.on('pageerror', (error) => console.log('page error:', error.message))

const shot = async (name) => {
  await wait(600)
  await page.screenshot({ path: path.join(OUT, `${name}.png`) })
  console.log('captured', name)
}

const clickByText = async (selector, text) => {
  const handles = await page.$$(selector)
  for (const handle of handles) {
    const label = await handle.evaluate((el) => el.textContent?.trim() ?? '')
    if (label.includes(text)) {
      await handle.click()
      return
    }
  }
  throw new Error(`Could not find ${selector} containing "${text}"`)
}

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' })
await shot('01-login')

await page.goto(`${BASE}/register`, { waitUntil: 'networkidle0' })
await shot('02-register')

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' })
await page.type('#email', EMAIL)
await page.type('#password', PASSWORD)
await page.click('button[type=submit]')
await page.waitForFunction(() => window.location.pathname === '/', { timeout: 15000 })
await page.waitForSelector('article', { timeout: 15000 })
await wait(4500) // let the welcome toast clear before the hero shot
await shot('03-events-dashboard')

await page.type('input[aria-label="Search events by name"]', 'fusion')
await page.waitForFunction(() => document.querySelectorAll('article').length === 1, {
  timeout: 10000,
})
await shot('04-search-results')

await page.click('button[aria-label="Clear search"]')
await page.waitForFunction(() => document.querySelectorAll('article').length > 1, {
  timeout: 10000,
})
await clickByText('button', 'Sports')
await wait(800)
await shot('05-category-filter')

await clickByText('button', 'All')
await wait(800)

// A different event from the one already booked, so My Bookings shows variety
await page.type('input[aria-label="Search events by name"]', 'Late Night Laughs')
await page.waitForFunction(() => document.querySelectorAll('article').length === 1, {
  timeout: 10000,
})
await clickByText('article button', 'Book tickets')
await page.waitForSelector('[role=dialog]', { timeout: 10000 })
await clickByText('[role=dialog] button', '2')
await shot('06-booking-dialog')
await clickByText('[role=dialog] button', 'Confirm booking')
await wait(1500)

await page.goto(`${BASE}/bookings`, { waitUntil: 'networkidle0' })
await wait(800)
await shot('07-my-bookings')

await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle0' })
await wait(600)
await shot('08-admin-events')

await clickByText('button', 'New event')
await page.waitForSelector('[role=dialog]', { timeout: 10000 })
await shot('09-admin-event-form')
await page.keyboard.press('Escape')

await clickByText('button', 'Seats')
await page.waitForSelector('[role=dialog]', { timeout: 10000 })
await shot('10-admin-add-seats')
await page.keyboard.press('Escape')

const mobile = await browser.newPage()
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true })
// The session is already in localStorage, so this lands straight on the dashboard.
await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle0' })
await mobile.waitForSelector('article', { timeout: 15000 })
await wait(800)
await mobile.screenshot({ path: path.join(OUT, '11-mobile-events.png') })
console.log('captured 11-mobile-events')

await browser.close()
