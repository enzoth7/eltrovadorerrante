-- Contador de clics hacia afuera de la web (redes, Spotify, correo).
-- Sólo guarda a dónde fue el clic, desde qué página y cuándo: nada que identifique a la persona.

create table if not exists public.outbound_clicks (
  id uuid primary key default gen_random_uuid(),
  destination text not null check (destination in (
    'Instagram', 'VSCO', 'Pinterest', 'Spotify', 'TikTok', 'Goodreads',
    'Letterboxd', 'Steam', 'MyAnimeList', 'Serializd', 'Correo', 'Otro'
  )),
  page text not null check (page ~ '^/' and char_length(page) <= 200),
  created_at timestamptz not null default now()
);

create index if not exists outbound_clicks_created_idx on public.outbound_clicks (created_at desc);

alter table public.outbound_clicks enable row level security;
revoke all on table public.outbound_clicks from anon, authenticated;
-- Los visitantes sólo pueden agregar destino y página; la fecha la pone la base.
grant insert (destination, page) on table public.outbound_clicks to anon, authenticated;
grant select on table public.outbound_clicks to authenticated;

create policy "Visitors can record a click"
on public.outbound_clicks for insert
to anon, authenticated
with check (created_at >= now() - interval '1 minute');

create policy "The editor can read clicks"
on public.outbound_clicks for select
to authenticated
using (true);

create or replace view public.outbound_click_totals
with (security_invoker = true)
as
select
  destination,
  count(*) filter (where created_at >= now() - interval '30 days') as last_30_days,
  count(*) as total
from public.outbound_clicks
group by destination;

revoke all on table public.outbound_click_totals from anon, authenticated;
grant select on table public.outbound_click_totals to authenticated;
