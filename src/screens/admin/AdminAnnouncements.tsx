import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type AnnouncementStatus } from '../../api/admin'
import { colors, fonts, radii } from '../../design/tokens'

const field: React.CSSProperties = {
  flex: 1, minWidth: 0, boxSizing: 'border-box', border: `1px solid ${colors.border}`, borderRadius: radii.sm,
  padding: '10px 12px', fontFamily: fonts.body, fontSize: 15, color: colors.navy, background: colors.card,
}

const button = (enabled: boolean, primary: boolean): React.CSSProperties => ({
  border: primary ? 'none' : `1px solid ${colors.primary}`, borderRadius: radii.full, padding: '12px 18px',
  background: !enabled ? colors.border : primary ? colors.primary : colors.card,
  color: !enabled ? colors.navy400 : primary ? '#fff' : colors.primary,
  fontFamily: fonts.display, fontWeight: 700, fontSize: 15, cursor: enabled ? 'pointer' : 'not-allowed',
})

const people = (n: number) => (n === 1 ? '1 persona' : `${n} personas`)

// /admin/correos: the one-off "DóndeTa ya está en tu celular" email. Reaches
// accounts without the app that never got it, so it can be sent again later
// and only new sign-ups receive it.
export default function AdminAnnouncements({ userEmail }: { userEmail: string }) {
  const [status, setStatus] = useState<AnnouncementStatus | null>(null)
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null)
  const [testTo, setTestTo] = useState(userEmail)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fail = (err: unknown) => setError(err instanceof Error ? err.message : String(err))
  const load = () => adminApi.appLaunchStatus().then(setStatus).catch(fail)

  useEffect(() => {
    void load()
    adminApi.appLaunchPreview().then(setPreview).catch(fail)
  }, [])

  // Poll while a send is running.
  const running = !!status?.run && !status.run.finishedAt
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => void load(), 2000)
    return () => window.clearInterval(id)
  }, [running])

  const sendTest = async () => {
    setBusy(true); setError(null); setNotice(null)
    try {
      const { sentTo } = await adminApi.appLaunchTest(testTo)
      setNotice(`✅ Prueba enviada a ${sentTo}`)
    } catch (err) { fail(err) } finally { setBusy(false) }
  }

  const sendAll = async () => {
    if (!status?.pending) return
    if (!window.confirm(`¿Enviar el anuncio a ${people(status.pending)}?\n\nCada persona lo recibe una sola vez. No se puede deshacer.`)) return
    setBusy(true); setError(null); setNotice(null)
    try {
      await adminApi.appLaunchSend()
      await load()
    } catch (err) { fail(err) } finally { setBusy(false) }
  }

  const run = status?.run
  const canSend = !busy && !running && !!status?.pending

  return (
    <div style={{ minHeight: '100vh', background: colors.background, fontFamily: fonts.body, color: colors.navy }}>
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 16px 64px' }}>
        <Link to="/admin" style={{ color: colors.primary, fontSize: 14 }}>← Volver</Link>
        <h1 style={{ fontFamily: fonts.display, fontSize: 24, margin: '12px 0 4px' }}>Correo: la app ya está disponible</h1>
        <p style={{ color: colors.navy400, fontSize: 14, marginTop: 0 }}>
          Anuncia la app de iPhone y Android a quienes tienen cuenta pero todavía no la instalaron. Cada persona lo
          recibe <strong>una sola vez</strong>: si lo envías otra vez más adelante, solo les llega a los que se registraron después.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 16 }}>
          <Tile label="Pendientes" value={status?.pending} highlight />
          <Tile label="Ya lo recibieron" value={status?.sent} />
          <Tile label="Ya tienen la app" value={status?.withApp} />
          <Tile label="Cuentas" value={status?.accounts} />
        </div>

        {run && (
          <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: radii.lg, padding: 14, marginBottom: 16, fontSize: 14 }}>
            {run.finishedAt ? '✅ Envío terminado' : '⏳ Enviando…'} {run.sent} de {run.total}
            {run.failed ? <span style={{ color: '#D64545' }}> · {run.failed} fallaron</span> : null}
          </div>
        )}

        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>1. Mándate una prueba</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          <input value={testTo} onChange={e => setTestTo(e.target.value)} type="email" placeholder="tu@correo.com" style={field} />
          <button type="button" onClick={() => void sendTest()} disabled={busy || !testTo.trim()} style={button(!busy && !!testTo.trim(), false)}>Enviar prueba</button>
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>2. Envíalo a todos los pendientes</div>
        <button type="button" onClick={() => void sendAll()} disabled={!canSend} style={{ ...button(canSend, true), width: '100%' }}>
          {running ? 'Enviando…' : status?.pending ? `Enviar a ${people(status.pending)}` : 'No hay nadie pendiente'}
        </button>

        {notice && <p style={{ color: colors.primaryDark, fontSize: 14, fontWeight: 600 }}>{notice}</p>}
        {error && <p style={{ color: '#D64545', fontSize: 14 }}>{error}</p>}

        <div style={{ fontSize: 13, fontWeight: 700, margin: '24px 0 8px' }}>Así se ve{preview ? ` · Asunto: ${preview.subject}` : ''}</div>
        {preview
          ? <iframe title="Vista previa del correo" srcDoc={preview.html} sandbox="" style={{ width: '100%', height: 900, border: `1px solid ${colors.border}`, borderRadius: radii.lg, background: '#F2F4F7' }} />
          : <p style={{ color: colors.navy400, fontSize: 14 }}>Cargando vista previa…</p>}
      </div>
    </div>
  )
}

function Tile({ label, value, highlight }: { label: string; value: number | undefined; highlight?: boolean }) {
  return (
    <div style={{ background: highlight ? '#E6F7F3' : colors.card, border: `1px solid ${colors.border}`, borderRadius: radii.lg, padding: 14 }}>
      <div style={{ fontFamily: fonts.display, fontSize: 24, fontWeight: 800 }}>{value ?? '…'}</div>
      <div style={{ fontSize: 13, color: colors.navy400 }}>{label}</div>
    </div>
  )
}
