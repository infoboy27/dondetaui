'use client'

import { useState, type FormEvent } from 'react'
import { colors, fonts } from '../../lib/tokens'

declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

const label: React.CSSProperties = { display: 'block', fontFamily: fonts.body, fontSize: 14, fontWeight: 700, color: colors.navy, marginBottom: 6 }
const input: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', border: `1px solid ${colors.border}`, borderRadius: 12, padding: '12px 14px',
  fontFamily: fonts.body, fontSize: 16, color: colors.navy, background: colors.card,
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

// "Pide tu informe de muestra": posts to /api/store-leads (same origin via
// nginx). The owner gets a Discord + email alert and follows up from
// /admin/solicitudes. Replaces a mailto button that did nothing on office
// computers without a mail app.
export default function StoreLeadForm({ contactEmail }: { contactEmail: string }) {
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    setState({ kind: 'sending' })
    try {
      const response = await fetch('/api/store-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { message?: string | string[] } | null
        const message = Array.isArray(body?.message) ? body.message[0] : body?.message
        throw new Error(response.status === 429 ? 'Ya recibimos varias solicitudes desde aquí. Intenta más tarde.' : message || 'No se pudo enviar.')
      }
      window.gtag?.('event', 'store_lead_submit', {})
      setState({ kind: 'sent' })
    } catch (error) {
      setState({ kind: 'error', message: error instanceof Error ? error.message : 'No se pudo enviar.' })
    }
  }

  if (state.kind === 'sent') {
    return (
      <div role="status" style={{ background: colors.primaryLight, borderRadius: 16, padding: 22, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 18, color: colors.navy, marginBottom: 6 }}>¡Recibido!</div>
        <p style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 1.7, color: colors.navy400, margin: 0 }}>
          Te escribimos en uno o dos días hábiles con el informe de los últimos 30 días de tu tienda.
        </p>
      </div>
    )
  }

  const sending = state.kind === 'sending'
  return (
    <form onSubmit={submit} style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 20, textAlign: 'left', maxWidth: 560, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div>
          <label htmlFor="lead-store" style={label}>Tienda</label>
          <input id="lead-store" name="storeName" required minLength={2} maxLength={120} autoComplete="organization" style={input} />
        </div>
        <div>
          <label htmlFor="lead-name" style={label}>Tu nombre</label>
          <input id="lead-name" name="contactName" required minLength={2} maxLength={120} autoComplete="name" style={input} />
        </div>
        <div>
          <label htmlFor="lead-email" style={label}>Correo</label>
          <input id="lead-email" name="email" type="email" required maxLength={200} autoComplete="email" style={input} />
        </div>
        <div>
          <label htmlFor="lead-whatsapp" style={label}>WhatsApp <span style={{ fontWeight: 400, color: colors.navy400 }}>(opcional)</span></label>
          <input id="lead-whatsapp" name="whatsapp" type="tel" maxLength={30} autoComplete="tel" placeholder="809-555-1234" style={input} />
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <label htmlFor="lead-website" style={label}>Web de la tienda <span style={{ fontWeight: 400, color: colors.navy400 }}>(opcional)</span></label>
        <input id="lead-website" name="website" maxLength={200} autoComplete="url" placeholder="tutienda.com.do" style={input} />
      </div>
      <div style={{ marginTop: 14 }}>
        <label htmlFor="lead-message" style={label}>¿Algo que quieras ver en el informe? <span style={{ fontWeight: 400, color: colors.navy400 }}>(opcional)</span></label>
        <textarea id="lead-message" name="message" maxLength={1000} rows={3} style={{ ...input, resize: 'vertical' }} />
      </div>
      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="lead-company">No llenar</label>
        <input id="lead-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={sending}
        style={{ display: 'block', width: '100%', marginTop: 18, border: 'none', background: sending ? colors.navy200 : colors.primary, color: '#fff', fontFamily: fonts.display, fontWeight: 700, fontSize: 16, borderRadius: 999, padding: '14px 28px', cursor: sending ? 'wait' : 'pointer' }}
      >
        {sending ? 'Enviando…' : 'Quiero mi informe'}
      </button>
      {state.kind === 'error' && (
        <p role="alert" style={{ fontFamily: fonts.body, fontSize: 14, color: '#D64545', margin: '12px 0 0' }}>
          {state.message} También puedes escribir a <a href={`mailto:${contactEmail}`} style={{ color: colors.primary }}>{contactEmail}</a>.
        </p>
      )}
      <p style={{ fontFamily: fonts.body, fontSize: 13, color: colors.navy400, margin: '12px 0 0', textAlign: 'center' }}>
        Solo usamos estos datos para enviarte el informe. ¿Prefieres correo? <a href={`mailto:${contactEmail}`} style={{ color: colors.primary }}>{contactEmail}</a>
      </p>
    </form>
  )
}
