-- Clics agrupados por red, país y dispositivo para la pestaña Analytics del panel.
-- Reemplaza las vistas sueltas: el panel filtra y arma cada fila con este resultado.

drop view if exists public.outbound_click_totals;
drop view if exists public.outbound_click_countries;
drop view if exists public.outbound_click_devices;

create or replace function public.click_breakdown(since timestamptz default null)
returns table (destination text, country text, device text, clicks bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.destination, c.country, c.device, count(*) as clicks
  from public.outbound_clicks c
  where since is null or c.created_at >= since
  group by c.destination, c.country, c.device;
$$;

revoke execute on function public.click_breakdown(timestamptz) from public, anon;
grant execute on function public.click_breakdown(timestamptz) to authenticated;
