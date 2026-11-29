import { describe, expect, it } from 'vitest'
import { APP_STORE_URL, PLAY_STORE_URL, appLaunchEmail } from './app-launch-email'

describe('app launch email', () => {
  it('links both stores in the html and the text', () => {
    const email = appLaunchEmail('Ana')
    for (const body of [email.html, email.text]) {
      expect(body).toContain(APP_STORE_URL)
      expect(body).toContain(PLAY_STORE_URL)
    }
  })

  it('greets by first name, or generically without one', () => {
    expect(appLaunchEmail('Ana María Pérez').text.startsWith('Hola, Ana:')).toBe(true)
    expect(appLaunchEmail(null).text.startsWith('Hola:')).toBe(true)
    expect(appLaunchEmail('  ').text.startsWith('Hola:')).toBe(true)
  })

  it('escapes user-provided names in the html', () => {
    const { html } = appLaunchEmail('<img src=x>')
    expect(html).not.toContain('<img src=x>')
    expect(html).toContain('&lt;img')
  })
})
