import { describe, expect, it } from 'vitest'
import { isLeadStatus, leadDiscordMessage, leadOwnerEmail, normalizeLead } from './store-lead'

describe('normalizeLead', () => {
  it('trims, lowercases the email and fills the website scheme', () => {
    const lead = normalizeLead({ storeName: '  Ferretería   Ochoa ', contactName: 'Ana\nPérez', email: ' Ana@Ochoa.COM ', website: 'ochoa.com.do', whatsapp: '+1 (809) 555-1234' })
    expect(lead).toEqual({
      storeName: 'Ferretería Ochoa', contactName: 'Ana Pérez', email: 'ana@ochoa.com',
      website: 'https://ochoa.com.do', whatsapp: '+1 (809) 555-1234', message: null,
    })
  })

  it('drops a WhatsApp that is not a phone number and empty optionals', () => {
    const lead = normalizeLead({ storeName: 'X', contactName: 'Y', email: 'a@b.co', whatsapp: 'llámame', website: '  ', message: '   ' })
    expect(lead.whatsapp).toBeNull()
    expect(lead.website).toBeNull()
    expect(lead.message).toBeNull()
  })

  it('keeps line breaks in the message but caps its length', () => {
    const lead = normalizeLead({ storeName: 'X', contactName: 'Y', email: 'a@b.co', message: `hola\nmundo${'x'.repeat(2000)}` })
    expect(lead.message?.startsWith('hola\nmundo')).toBe(true)
    expect(lead.message).toHaveLength(1000)
  })
})

describe('messages', () => {
  const lead = { storeName: 'Ochoa', contactName: 'Ana', email: 'ana@ochoa.com', whatsapp: '8095551234', website: null, message: null }

  it('masks the email in Discord', () => {
    const text = leadDiscordMessage(lead)
    expect(text).toContain('Ochoa')
    expect(text).toContain('a•••@ochoa.com')
    expect(text).not.toContain('ana@ochoa.com')
  })

  it('gives the owner the full contact details', () => {
    const { subject, text } = leadOwnerEmail(lead)
    expect(subject).toContain('Ochoa')
    expect(text).toContain('ana@ochoa.com')
    expect(text).toContain('8095551234')
  })

  it('validates statuses', () => {
    expect(isLeadStatus('contacted')).toBe(true)
    expect(isLeadStatus('paid')).toBe(false)
  })
})
