-- One JSON document for the store report. :'slug' is the retailer slug.
-- Read-only; human clicks only (is_bot = false); offers seen in the last 3 days.
with r as (select id, name, slug from retailers where slug = :'slug'),
live as (
  select o.product_variant_id, o.retailer_id, o.price, o.url, v.product_id
  from offers o join product_variants v on v.id = o.product_variant_id
  where o.last_seen_at > now() - interval '3 days' and o.availability <> 'out_of_stock'
),
mine as (select l.* from live l join r on r.id = l.retailer_id),
rivals as (
  select l.product_variant_id, min(l.price) best, (array_agg(rt.name order by l.price))[1] best_store
  from live l join retailers rt on rt.id = l.retailer_id
  where l.retailer_id <> (select id from r)
  group by 1
),
cmp as (
  select m.product_variant_id, p.name, p.slug, m.price mine, rv.best, rv.best_store,
    round((m.price / rv.best - 1) * 100, 1) pct
  from mine m join rivals rv using (product_variant_id) join products p on p.id = m.product_id
),
clicks as (
  select c.* from outbound_clicks c join r on r.id = c.retailer_id
  where not c.is_bot and c.clicked_at > now() - interval '30 days'
)
select json_build_object(
  'store', (select name from r),
  'generated', to_char(now() at time zone 'America/Santo_Domingo', 'YYYY-MM-DD'),
  'clicks30', (select count(*) from clicks),
  'clicksBySource', (select coalesce(json_object_agg(source, n), '{}') from (select source, count(*) n from clicks group by 1) s),
  'clicksByWeek', (select coalesce(json_agg(json_build_object('week', wk, 'n', n) order by d), '[]') from (
      select to_char(date_trunc('week', clicked_at), 'DD/MM') wk, date_trunc('week', clicked_at) d, count(*) n from clicks group by 1, 2 order by 2) w),
  'allStoresClicks30', (select count(*) from outbound_clicks where not is_bot and clicked_at > now() - interval '30 days'),
  'topProducts', (select coalesce(json_agg(t), '[]') from (
      select p.name, count(*) n from clicks c join products p on p.id = c.product_id group by 1 order by 2 desc limit 10) t),
  'liveOffers', (select count(*) from mine),
  'compared', (select count(*) from cmp),
  'cheapest', (select count(*) from cmp where mine <= best),
  'avgAbove', (select round(avg(pct), 1) from cmp where mine > best),
  'mostExpensive', (select coalesce(json_agg(t), '[]') from (
      select name, mine, best, best_store, pct from cmp where mine > best order by pct desc limit 8) t),
  'bestDeals', (select coalesce(json_agg(t), '[]') from (
      select name, mine, best, best_store, pct from cmp where mine < best order by pct asc limit 8) t)
);
