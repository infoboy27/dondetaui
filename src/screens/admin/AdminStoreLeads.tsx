import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type StoreLead, type StoreLeadStatus } from '../../api/admin'
import { colors, fonts, radii } from '../../design/tokens'

const STATUS_LABELS: Record<StoreLeadStatus, string> = {
  new: 'Nueva',
  contacted: 'Contactada',
  report_sent: 'Informe enviado',
  customer: 'Cliente',
  discarded: 'Descartada',
}

const dateFormat = new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santo_Domingo' })

// WhatsApp link from what the store typed: digits only, DR numbers get +1.
function whatsappLink(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return `https://wa.me/${digits.length === 10 ? `1${digits}` : digits}`
}

// /admin/solicitudes: requests from the "Pide tu informe de muestra" form on /para-tiendas.
export default function AdminStoreLeads() {
  const [leads, setLeads] = useState<StoreLead[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fail = (err: unknown) => setError(err instanceof Error ? err.message : String(err))

  useEffect(() => {
    adminApi.storeLeads().then(r => setLeads(r.leads)).catch(fail)
  }, [])

  const setStatus = async (id: string, status: StoreLeadStatus) => {
    setError(null)
    try {
      const updated = await adminApi.setStoreLeadStatus(id, status)
      setLeads(current => current?.map(lead => (lead.id === id ? updated : lead)) ?? null)
    } catch (err) { fail(err) }
  }

  const fresh = leads?.filter(lead => lead.status === 'new').length ?? 0

  return (
    <div style={{ minHeight: '100vh', background: colors.background, fontFamily: fonts.body, color: colors.navy }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px 64px' }}>
        <Link to="/admin" style={{ color: colors.primary, fontSize: 14 }}>← Volver</Link>
        <h1 style={{ fontFamily: fonts.display, fontSize: 24, margin: '12px 0 4px' }}>Solicitudes de tiendas</h1>
        <p style={{ color: colors.navy400, fontSize: 14, marginTop: 0 }}>
          Lo que llega desde el formulario de <a href="/para-tiendas" style={{ color: colors.primary }}>/para-tiendas</a>.
          {leads && ` ${leads.length} en total, ${fresh} sin atender.`}
        </p>

        {error && <p style={{ color: '#D64545', fontSize: 14 }}>{error}</p>}
        {!leads && !error && <p style={{ color: colors.navy400, fontSize: 14 }}>Cargando…</p>}
        {leads?.length === 0 && (
          <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: radii.lg, padding: 18, fontSize: 14, color: colors.navy400 }}>
            Todavía no ha llegado ninguna solicitud. Cuando una tienda llene el formulario, te avisamos por Discord y por correo.
          </div>
        )}

        <div style={{ display: 'grid', gap: 12 }}>
          {leads?.map(lead => (
            <article key={lead.id} style={{ background: lead.status === 'new' ? colors.primaryLight : colors.card, border: `1px solid ${colors.border}`, borderRadius: radii.lg, padding: 16 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
                <h2 style={{ fontFamily: fonts.display, fontSize: 18, margin: 0 }}>{lead.storeName}</h2>
                <span style={{ fontSize: 12, color: colors.navy400 }}>{dateFormat.format(new Date(lead.createdAt))}</span>
                <select
                  aria-label={`Estado de ${lead.storeName}`}
                  value={lead.status}
                  onChange={e => void setStatus(lead.id, e.target.value as StoreLeadStatus)}
                  style={{ marginLeft: 'auto', border: `1px solid ${colors.border}`, borderRadius: radii.sm, padding: '6px 8px', fontFamily: fonts.body, fontSize: 14, background: colors.card, color: colors.navy }}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div style={{ fontSize: 14, marginTop: 8, lineHeight: 1.7 }}>
                <div>{lead.contactName} · <a href={`mailto:${lead.email}`} style={{ color: colors.primary }}>{lead.email}</a></div>
                {lead.whatsapp && <div>WhatsApp: <a href={whatsappLink(lead.whatsapp)} target="_blank" rel="noreferrer" style={{ color: colors.primary }}>{lead.whatsapp}</a></div>}
                {lead.website && <div>Web: <a href={lead.website} target="_blank" rel="noreferrer noopener" style={{ color: colors.primary }}>{lead.website}</a></div>}
                {lead.message && <p style={{ whiteSpace: 'pre-wrap', margin: '8px 0 0', color: colors.navy }}>{lead.message}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
