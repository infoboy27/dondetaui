import type { Metadata } from 'next'
import { CONTACT_EMAIL } from '../../lib/content'
import { Card, H1, H2, H3, Lead, List, P, Shell } from '../../lib/page'
import { COUNTRY } from '../../lib/site'
import { colors, fonts } from '../../lib/tokens'

export const metadata: Metadata = {
  title: 'Para tiendas — DóndeTa',
  description:
    `Informes de precios de la competencia, tráfico de compradores y publicidad identificada para tiendas en ${COUNTRY.name}. DóndeTa nunca cambia el orden de los precios.`,
  alternates: { canonical: '/para-tiendas' },
}

const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Tienda: quiero mi informe de muestra')}`

const OFFERS = [
  {
    title: 'Informe mensual de precios',
    body: 'Cuántos compradores te enviamos, qué productos tuyos miran más, dónde tu precio está por encima de la competencia y dónde ganas. Con el historial de cada producto.',
    tag: 'El primero es gratis',
  },
  {
    title: 'Alertas de la competencia',
    body: 'Te avisamos cuando otra tienda baja el precio de un producto que tú vendes, para que decidas a tiempo.',
    tag: 'Incluido en el informe',
  },
  {
    title: 'Publicidad identificada',
    body: 'Espacios en la web, la app y el boletín de ofertas, siempre marcados como anuncio y separados de la comparación.',
    tag: 'Por campaña o por mes',
  },
  {
    title: 'Catálogo correcto en DóndeTa',
    body: 'Si nos compartes tu catálogo o nos avisas de un error, tus productos aparecen con el nombre, la foto y el precio correctos.',
    tag: 'Gratis',
  },
]

export default function ForStoresPage() {
  return (
    <Shell>
      <H1>Para tiendas</H1>
      <Lead>
        Cada día, compradores {COUNTRY.isDominican ? 'dominicanos' : `de ${COUNTRY.name}`} comparan precios en DóndeTa antes de comprar una
        nevera, un aire o una lavadora, y pulsan &ldquo;Ver en la tienda&rdquo; para terminar la compra en tu web. Te mostramos
        cuántos son, qué buscan y cómo están tus precios frente al mercado.
      </Lead>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 26 }}>
        {OFFERS.map(offer => (
          <Card key={offer.title}>
            <span style={{ display: 'inline-block', background: colors.primaryLight, color: colors.navy, fontFamily: fonts.body, fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px', marginBottom: 10 }}>
              {offer.tag}
            </span>
            <H3>{offer.title}</H3>
            <P>{offer.body}</P>
          </Card>
        ))}
      </div>

      <section style={{ marginBottom: 26 }}>
        <H2>Qué datos usamos</H2>
        <List items={[
          'Precios publicados en las webs de las tiendas, revisados varias veces al día y guardados con su historial.',
          'Visitas de personas que pulsaron "Ver en la tienda" desde DóndeTa (sin bots), por producto, semana y origen: Google, la web o la app.',
          'Nunca vendemos datos personales de los compradores. Los informes muestran solo cifras agregadas.',
        ]} />
      </section>

      <section style={{ marginBottom: 26, background: colors.navy, borderRadius: 16, padding: 22 }}>
        <h2 style={{ fontFamily: fonts.display, fontSize: 22, color: '#fff', margin: '0 0 10px' }}>Lo que nunca hacemos</h2>
        <p style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 1.75, color: '#D7E0EA', margin: 0 }}>
          Ninguna tienda puede pagar para subir en la comparación, esconder a otra o cambiar un precio. Los anuncios
          siempre dicen que son anuncios. Por eso los compradores confían en DóndeTa, y por eso una visita que te enviamos
          llega con intención de compra. Más detalles en la{' '}
          <a href="/metodologia" style={{ color: colors.primary }}>metodología</a>.
        </p>
      </section>

      <section style={{ marginBottom: 26, textAlign: 'center' }}>
        <H2>Pide tu informe de muestra</H2>
        <P>Escríbenos con el nombre de tu tienda y te enviamos el informe de los últimos 30 días, sin costo.</P>
        <a
          href={MAILTO}
          style={{ display: 'inline-block', background: colors.primary, color: '#fff', fontFamily: fonts.display, fontWeight: 700, fontSize: 16, textDecoration: 'none', borderRadius: 999, padding: '14px 28px', marginTop: 6 }}
        >
          Quiero mi informe
        </a>
        <P>
          <span style={{ display: 'block', marginTop: 12 }}>o escribe a <a href={MAILTO} style={{ color: colors.primary }}>{CONTACT_EMAIL}</a></span>
        </P>
      </section>
    </Shell>
  )
}
