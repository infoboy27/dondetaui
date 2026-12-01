"""Renders the monthly DóndeTa store report (HTML, then PDF with Chrome).

usage:
  psql ... -v slug=plaza-lama -At -f report.sql > data.json   (read-only session)
  python3 render.py data.json out.pdf

The JSON comes from report.sql. Human clicks only, last 30 days.
"""
import html
import json
import subprocess
import sys
import tempfile
from pathlib import Path

GREEN, NAVY, MINT, ORANGE, MUTED, BORDER = '#00B894', '#0F1D2D', '#E6F7F3', '#FF9F1C', '#5B6B7C', '#E8EDF2'
LOGO = 'https://dondeta.com.do/email/dondeta-logo.png'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SOURCE_LABELS = {'seo': 'Google (páginas de precios)', 'web': 'Web de DóndeTa', 'app': 'App iPhone/Android'}


def rd(value: float) -> str:
    return f"RD${value:,.0f}"


def esc(value: object) -> str:
    return html.escape(str(value))


def load(path: str) -> dict:
    lines = [line for line in Path(path).read_text().splitlines() if not line.startswith('Output format')]
    return json.loads(''.join(lines))


def bars(weeks: list[dict]) -> str:
    peak = max([w['n'] for w in weeks] or [1])
    cols = ''.join(
        f'<div class="bar"><div class="val">{w["n"]}</div><div class="fill" style="height:{max(4, round(w["n"] / peak * 120))}px"></div>'
        f'<div class="lbl">{esc(w["week"])}</div></div>' for w in weeks)
    return f'<div class="bars">{cols}</div>'


def price_rows(rows: list[dict], better: bool) -> str:
    if not rows:
        return '<tr><td colspan="4" class="muted">Sin productos en esta situación.</td></tr>'
    out = []
    for r in rows:
        pct = abs(r['pct'])
        tag = f'<span class="good">{pct:.0f}% más barato</span>' if better else f'<span class="bad">{pct:.0f}% más caro</span>'
        out.append(f'<tr><td>{esc(r["name"])}</td><td class="num">{rd(r["mine"])}</td>'
                   f'<td class="num">{rd(r["best"])}<div class="muted small">{esc(r["best_store"])}</div></td><td class="num">{tag}</td></tr>')
    return ''.join(out)


def render(d: dict) -> str:
    store = esc(d['store'])
    share = round(d['clicks30'] / d['allStoresClicks30'] * 100) if d['allStoresClicks30'] else 0
    cheapest_pct = round(d['cheapest'] / d['compared'] * 100) if d['compared'] else 0
    sources = ''.join(
        f'<tr><td>{esc(SOURCE_LABELS.get(k, k))}</td><td class="num">{v}</td></tr>'
        for k, v in sorted(d['clicksBySource'].items(), key=lambda kv: -kv[1]))
    top = ''.join(f'<tr><td>{esc(p["name"])}</td><td class="num">{p["n"]}</td></tr>' for p in d['topProducts'])
    return f'''<!doctype html><html lang="es"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>
@page {{ size: A4; margin: 14mm 14mm 16mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'DM Sans', Arial, sans-serif; color: {NAVY}; font-size: 11.5px; line-height: 1.45; margin: 0; }}
h1, h2, .big {{ font-family: Poppins, Arial, sans-serif; }}
h1 {{ font-size: 24px; margin: 18px 0 2px; }}
h2 {{ font-size: 15px; margin: 22px 0 8px; }}
.muted {{ color: {MUTED}; }} .small {{ font-size: 10px; }}
.head {{ display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid {GREEN}; padding-bottom: 10px; }}
.tag {{ background: {ORANGE}; color: {NAVY}; font-weight: 800; font-size: 10px; letter-spacing: .5px; text-transform: uppercase; border-radius: 99px; padding: 4px 10px; }}
.kpis {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 14px; }}
.kpi {{ background: {MINT}; border-radius: 12px; padding: 12px; }}
.kpi .big {{ font-size: 24px; font-weight: 800; }}
.kpi div:last-child {{ color: {MUTED}; font-size: 10.5px; }}
table {{ width: 100%; border-collapse: collapse; }}
td, th {{ padding: 6px 4px; border-bottom: 1px solid {BORDER}; vertical-align: top; text-align: left; }}
th {{ font-size: 10px; color: {MUTED}; text-transform: uppercase; letter-spacing: .4px; }}
.num {{ text-align: right; white-space: nowrap; }}
.good {{ color: #007A63; font-weight: 700; }} .bad {{ color: #C0392B; font-weight: 700; }}
.cols {{ display: grid; grid-template-columns: 1.3fr 1fr; gap: 18px; }}
.bars {{ display: flex; align-items: flex-end; gap: 10px; height: 160px; padding-top: 10px; }}
.bar {{ flex: 1; text-align: center; }}
.bar .fill {{ background: {GREEN}; border-radius: 6px 6px 0 0; }}
.bar .val {{ font-weight: 700; font-size: 10.5px; }} .bar .lbl {{ font-size: 10px; color: {MUTED}; margin-top: 4px; }}
.box {{ border: 1px solid {BORDER}; border-radius: 12px; padding: 12px 14px; }}
.page-break {{ page-break-before: always; }}
.cta {{ background: {NAVY}; color: #fff; border-radius: 14px; padding: 16px 18px; margin-top: 20px; }}
.cta h2 {{ color: #fff; margin-top: 0; }}
.cta li {{ margin-bottom: 4px; }}
</style></head><body>
<div class="head"><img src="{LOGO}" height="34" alt="DóndeTa"><span class="tag">Informe de muestra</span></div>
<h1>{store}: tráfico y posición de precios</h1>
<div class="muted">Últimos 30 días · generado el {esc(d["generated"])} · fuente: datos propios de DóndeTa (clics de personas, sin bots; precios publicados en las webs de las tiendas)</div>

<div class="kpis">
  <div class="kpi"><div class="big">{d["clicks30"]}</div><div>visitas que DóndeTa le envió a {store}</div></div>
  <div class="kpi"><div class="big">{share}%</div><div>de todos los clics de DóndeTa hacia tiendas</div></div>
  <div class="kpi"><div class="big">{d["liveOffers"]}</div><div>productos de {store} que seguimos a diario</div></div>
  <div class="kpi"><div class="big">{cheapest_pct}%</div><div>de los productos comparables donde {store} es la más barata ({d["cheapest"]} de {d["compared"]})</div></div>
</div>

<div class="cols">
  <div><h2>Visitas por semana</h2><div class="box">{bars(d["clicksByWeek"])}</div></div>
  <div><h2>De dónde llegan</h2><table><tr><th>Origen</th><th class="num">Visitas</th></tr>{sources}</table>
  <p class="muted small">Cada visita es una persona que vio el precio en DóndeTa y pulsó "Ver en la tienda".</p></div>
</div>

<h2>Productos de {store} que más visitas generaron</h2>
<table><tr><th>Producto</th><th class="num">Visitas</th></tr>{top}</table>

<div class="page-break"></div>
<h2>Dónde {store} está más cara que la competencia</h2>
<p class="muted">Mismo producto, disponible y publicado en los últimos 3 días. Cuando {store} no es la más barata, está en promedio <b>{d["avgAbove"]}%</b> por encima del mejor precio.</p>
<table><tr><th>Producto</th><th class="num">{store}</th><th class="num">Mejor precio</th><th class="num">Diferencia</th></tr>{price_rows(d["mostExpensive"], False)}</table>

<h2>Dónde {store} gana en precio</h2>
<p class="muted">Productos donde {store} tiene el mejor precio. Son los que más conviene destacar en tus campañas.</p>
<table><tr><th>Producto</th><th class="num">{store}</th><th class="num">Siguiente mejor</th><th class="num">Ventaja</th></tr>{price_rows(d["bestDeals"], True)}</table>

<div class="cta">
  <h2>Qué incluye el informe mensual completo</h2>
  <ul>
    <li>Este informe cada mes, con todas las categorías y el historial de precios de cada producto.</li>
    <li>Alertas cuando un competidor baja el precio de un producto que tú vendes.</li>
    <li>Productos que buscan los compradores y que tu tienda no publica.</li>
    <li>Espacios publicitarios en DóndeTa, siempre identificados como anuncio. <b>Nunca cambiamos el orden de los precios:</b> por eso los compradores confían en DóndeTa.</li>
  </ul>
  <div>dondeta.com.do/para-tiendas</div>
</div>
</body></html>'''


def main() -> None:
    data_path, out_path = sys.argv[1], sys.argv[2]
    page = render(load(data_path))
    out = Path(out_path).resolve()
    html_path = out.with_suffix('.html')
    html_path.write_text(page)
    with tempfile.TemporaryDirectory() as profile:
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={profile}', '--no-pdf-header-footer',
                        '--virtual-time-budget=8000', f'--print-to-pdf={out}', html_path.as_uri()],
                       check=True, capture_output=True)
    print(out)


if __name__ == '__main__':
    main()
