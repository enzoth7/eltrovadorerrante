import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, hasSupabaseConfig } from '@/lib/supabase/config';
import { countryFor, deviceFor, isOutboundDestination } from '@/lib/outbound-clicks';

// Recibe cada clic hacia afuera de la web y lo guarda en public.outbound_clicks.
// Se guarda el destino, la página, el país (sin la IP) y el tipo de dispositivo:
// nada que identifique a quien hizo clic.
export async function POST(request: Request) {
  // Las vistas previas de Vercel no cuentan, para no mezclar pruebas con visitas reales.
  if (process.env.VERCEL_ENV === 'preview' || !hasSupabaseConfig()) {
    return new Response(null, { status: 204 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }

  const { destination, page } = (payload ?? {}) as { destination?: unknown; page?: unknown };
  if (!isOutboundDestination(destination) || typeof page !== 'string' || !page.startsWith('/') || page.length > 200) {
    return new Response(null, { status: 400 });
  }

  const device = deviceFor(request.headers.get('user-agent') ?? '');
  if (!device) return new Response(null, { status: 204 }); // robots: no cuentan
  const country = countryFor(request.headers.get('x-vercel-ip-country'));

  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.from('outbound_clicks').insert({ destination, page, country, device });
  if (error) {
    console.error('No se pudo guardar el clic:', error.message);
    return new Response(null, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
