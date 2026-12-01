// "DóndeTa ya está en tu celular": one-off announcement of the iPhone and
// Android apps, sent from /admin/correos. Pure (no Nest) so the root suite
// tests it. Images are hosted from the web app's public/email folder.

export const APP_LAUNCH_CAMPAIGN = 'app_launch_2026'

const GREEN = '#00B894'
const NAVY = '#0F1D2D'
const MUTED = '#5B6B7C'
const MINT = '#E6F7F3'
const ORANGE = '#FF9F1C'
const SITE = 'https://dondeta.com.do'
const HERO_URL = `${SITE}/email/app-launch-hero.jpg`
export const APP_STORE_URL = 'https://apps.apple.com/app/id6835941043'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.jfmcss.dondeta&referrer=utm_source%3Demail%26utm_campaign%3Dapp_launch'

const FEATURES: Array<[icon: string, title: string, body: string]> = [
  ['🔔', 'Alertas al celular', 'Te avisamos en el momento en que baja de precio lo que quieres.'],
  ['📈', 'Historial de precios', 'Mira si una “oferta” es oferta de verdad o si el precio lleva semanas igual.'],
  ['🏬', '8 tiendas en segundos', 'Compara lo mismo en varias tiendas dominicanas sin abrir 8 pestañas.'],
  ['❤️', 'Tu cuenta, en todos lados', 'Entra con el mismo correo y contraseña: tus alertas y favoritos te siguen.'],
]

function escape(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

function firstName(name: string | null): string | null {
  return name?.trim().split(/\s+/)[0] || null
}

const storeButton = (href: string, top: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:${NAVY};color:#ffffff;text-decoration:none;border-radius:12px;padding:10px 18px;margin:6px;min-width:150px;text-align:left;font-family:Arial,sans-serif">` +
  `<span style="display:block;font-size:11px;line-height:13px;opacity:.85">${top}</span><span style="display:block;font-size:18px;line-height:22px;font-weight:700">${label}</span></a>`

export function appLaunchEmail(name: string | null): { subject: string; text: string; html: string } {
  const first = firstName(name)
  const hello = first ? `Hola, ${first}:` : 'Hola:'
  const features = FEATURES.map(([icon, title, body]) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;background:${MINT};border-radius:14px"><tr>` +
    `<td width="52" style="padding:14px 0 14px 16px;font-size:26px;vertical-align:top">${icon}</td>` +
    `<td style="padding:14px 16px 14px 8px"><div style="font-family:Poppins,Arial,sans-serif;font-size:15px;font-weight:700;color:${NAVY}">${title}</div>` +
    `<div style="font-size:14px;line-height:20px;color:${MUTED}">${body}</div></td></tr></table>`).join('')

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#F2F4F7;font-family:'DM Sans',Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">Gratis en iPhone y Android: alertas de precio al celular y el historial de cada producto.</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F4F7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden">
<tr><td><a href="${SITE}"><img src="${HERO_URL}" alt="DóndeTa — Compara antes de comprar" width="560" style="display:block;width:100%;height:auto;border:0"></a></td></tr>
<tr><td style="padding:28px 28px 8px">
<span style="display:inline-block;background:${ORANGE};color:${NAVY};font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;border-radius:999px;padding:4px 10px">Nuevo</span>
<h1 style="margin:14px 0 10px;font-family:Poppins,Arial,sans-serif;font-size:26px;line-height:32px;color:${NAVY}">DóndeTa ya está en tu celular 📱</h1>
<p style="margin:0 0 14px;font-size:15px;line-height:22px;color:${NAVY}">${escape(hello)}</p>
<p style="margin:0 0 18px;font-size:15px;line-height:22px;color:${NAVY}">Gracias por ser de los primeros en DóndeTa. Ahora puedes llevarlo en el bolsillo: la app es <b>gratis</b> en <b>iPhone</b> y <b>Android</b>.</p>
</td></tr>
<tr><td align="center" style="padding:0 22px 8px">${storeButton(APP_STORE_URL, 'Descárgala en el', 'App Store')}${storeButton(PLAY_STORE_URL, 'Disponible en', 'Google Play')}</td></tr>
<tr><td style="padding:18px 28px 6px">${features}</td></tr>
<tr><td style="padding:8px 28px 26px">
<p style="margin:0 0 6px;font-size:15px;line-height:22px;color:${NAVY}"><b>Un consejo:</b> después de instalarla, activa las notificaciones y crea tu primera alerta en algo que quieras comprar. Nosotros vigilamos el precio por ti.</p>
<div style="text-align:center;margin:20px 0 4px"><a href="${SITE}" style="display:inline-block;background:${GREEN};color:${NAVY};font-weight:700;font-size:15px;text-decoration:none;border-radius:999px;padding:13px 28px">¿Prefieres la web? Entra a DóndeTa</a></div>
<p style="margin:22px 0 0;font-size:14px;color:${MUTED}">— El equipo de DóndeTa</p>
</td></tr></table>
<p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:18px;color:${MUTED};text-align:center">Recibes este correo porque tienes una cuenta en <a href="${SITE}" style="color:${MUTED}">dondeta.com.do</a>. Es un aviso único: no te vamos a llenar el buzón.</p>
</td></tr></table></body></html>`

  const text = [
    hello, '',
    'DóndeTa ya está en tu celular. La app es gratis en iPhone y Android.', '',
    `iPhone: ${APP_STORE_URL}`, `Android: ${PLAY_STORE_URL}`, '',
    ...FEATURES.map(([, title, body]) => `• ${title}: ${body}`), '',
    'Un consejo: activa las notificaciones y crea tu primera alerta en algo que quieras comprar.', '',
    '— El equipo de DóndeTa', SITE, '',
    'Recibes este correo porque tienes una cuenta en dondeta.com.do. Es un aviso único.',
  ].join('\n')

  return { subject: 'DóndeTa ya está en tu celular 📱 (iPhone y Android)', text, html }
}
