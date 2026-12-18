import { createClient } from '@/lib/supabase/server';
import { ClickFilters } from '@/components/admin/ClickFilters';
import { ClicksTable } from '@/components/admin/ClicksTable';
import { buildClickStats, DEFAULT_PERIOD, PERIODS, periodSince, type BreakdownRow, type PeriodValue } from '@/lib/click-stats';

export const metadata = { title: 'Analytics', robots: { index: false, follow: false } };

const VERCEL_ANALYTICS_URL = 'https://vercel.com/enzo-thomes-projects/eltrovadorerrante/analytics';

type SearchParams = Promise<{ periodo?: string; pais?: string; dispositivo?: string }>;

export default async function AdminAnalyticsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const period: PeriodValue = PERIODS.some((p) => p.value === params.periodo) ? (params.periodo as PeriodValue) : DEFAULT_PERIOD;
  const country = params.pais ?? '';
  const device = params.dispositivo ?? '';

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('click_breakdown', { since: periodSince(period) });
  const stats = buildClickStats((data ?? []) as BreakdownRow[], { country, device });

  return (
    <main className="px-6 py-14 sm:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="border-b border-black pb-10">
          <h1 className="text-5xl font-bold uppercase leading-none tracking-[-0.045em] text-blue md:text-7xl">Analytics</h1>
        </div>

        <section className="mt-12">
          <h2 className="text-4xl font-bold leading-none tracking-[-0.035em] text-blue md:text-5xl">Clics a tus redes</h2>
          <p className="mt-4 max-w-2xl font-article text-lg leading-relaxed text-black/65">
            Cuántas veces alguien salió de la web hacia cada red, desde qué país y en qué dispositivo. Se cuenta el clic, no quién lo hizo.
          </p>

          <div className="mt-10">
            <ClickFilters key={`${period}|${country}|${device}`} period={period} country={country} device={device} countryOptions={stats.countryOptions} />
          </div>

          <div className="mt-10">
            {error ? (
              <p className="border-l-2 border-blue pl-4" role="alert">No se pudieron leer los clics. Probá recargar la página.</p>
            ) : (
              <ClicksTable rows={stats.rows} total={stats.total} countries={stats.countries} devices={stats.devices} />
            )}
          </div>

          <p className="mt-10 max-w-2xl font-article text-lg leading-relaxed text-black/65">
            Las visitas a cada página las cuenta Vercel.{' '}
            <a className="text-blue underline underline-offset-4" href={VERCEL_ANALYTICS_URL} target="_blank" rel="noopener noreferrer">Ver las visitas en Vercel</a>
          </p>
        </section>
      </div>
    </main>
  );
}
