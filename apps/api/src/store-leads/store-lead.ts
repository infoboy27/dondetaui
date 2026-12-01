// Pure helpers for the /para-tiendas request form. No Nest imports, so the
// root vitest run can test them.
import { maskEmail } from '../auth/codes'

export const LEAD_STATUSES = ['new', 'contacted', 'report_sent', 'customer', 'discarded'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
}

export interface StoreLeadInput {
  storeName: string
  contactName: string
  email: string
  whatsapp?: string | null
  website?: string | null
  message?: string | null
}

// Collapse whitespace and drop control characters; empty optional fields become null.
const tidy = (value: string | null | undefined, max: number): string | null => {
  const cleaned = (value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
  return cleaned || null
}

export function normalizeLead(input: StoreLeadInput): StoreLeadInput {
  const whatsapp = tidy(input.whatsapp, 30)
  let website = tidy(input.website, 200)
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`
  return {
    storeName: tidy(input.storeName, 120) ?? '',
    contactName: tidy(input.contactName, 120) ?? '',
    email: (tidy(input.email, 200) ?? '').toLowerCase(),
    whatsapp: whatsapp && /^[+\d][\d\s()-]{6,}$/.test(whatsapp) ? whatsapp : null,
    website,
    message: (input.message ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, 1000) || null,
  }
}

// Discord: enough to know who wrote, without the full email (the channel is
// shared); details are in /admin/solicitudes and in the owner's email.
export function leadDiscordMessage(lead: StoreLeadInput): string {
  return [
    '🏬 Nueva solicitud de informe en /para-tiendas',
    `• Tienda: ${lead.storeName}`,
    `• Contacto: ${lead.contactName} (${maskEmail(lead.email)})`,
    ...(lead.whatsapp ? ['• Dejó WhatsApp'] : []),
    '• Ver en /admin/solicitudes',
  ].join('\n')
}

export function leadOwnerEmail(lead: StoreLeadInput): { subject: string; text: string } {
  const lines = [
    `Tienda: ${lead.storeName}`,
    `Contacto: ${lead.contactName}`,
    `Correo: ${lead.email}`,
    `WhatsApp: ${lead.whatsapp ?? '—'}`,
    `Web: ${lead.website ?? '—'}`,
    '',
    lead.message ? `Mensaje:\n${lead.message}` : 'Sin mensaje.',
    '',
    'Gestiona la solicitud en https://dondeta.com.do/admin/solicitudes',
  ]
  return { subject: `Solicitud de informe: ${lead.storeName}`, text: lines.join('\n') }
}
