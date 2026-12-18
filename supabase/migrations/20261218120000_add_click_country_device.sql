-- País y tipo de dispositivo de cada clic hacia afuera.
-- El país es el código de dos letras que da Vercel por la conexión (no se guarda la IP);
-- el dispositivo es sólo la categoría: Celular, Computadora o Tablet.

alter table public.outbound_clicks
  add column if not exists country text check (country ~ '^[A-Z]{2}$'),
  add column if not exists device text check (device in ('Celular', 'Computadora', 'Tablet'));

grant insert (country, device) on table public.outbound_clicks to anon, authenticated;

create or replace view public.outbound_click_countries
with (security_invoker = true)
as
select
  country,
  count(*) filter (where created_at >= now() - interval '30 days') as last_30_days,
  count(*) as total
from public.outbound_clicks
group by country;

create or replace view public.outbound_click_devices
with (security_invoker = true)
as
select
  device,
  count(*) filter (where created_at >= now() - interval '30 days') as last_30_days,
  count(*) as total
from public.outbound_clicks
group by device;

revoke all on table public.outbound_click_countries, public.outbound_click_devices from anon, authenticated;
grant select on table public.outbound_click_countries, public.outbound_click_devices to authenticated;
