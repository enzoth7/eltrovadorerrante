import { OUTBOUND_DESTINATIONS, type OutboundDestination } from '@/lib/outbound-clicks';

// Una fila de public.click_breakdown: clics agrupados por red, país y dispositivo.
export type BreakdownRow = { destination: string; country: string | null; device: string | null; clicks: number | string };

export type Part = { key: string; label: string; count: number };
export type DestinationRow = { destination: OutboundDestination; clicks: number; countries: Part[]; devices: Part[] };

export const PERIODS = [
  { value: '24h', label: 'Últimas 24 horas', days: 1 },
  { value: '7', label: 'Últimos 7 días', days: 7 },
  { value: '30', label: 'Últimos 30 días', days: 30 },
  { value: 'todo', label: 'Desde el inicio', days: null },
] as const;
export type PeriodValue = (typeof PERIODS)[number]['value'];
export const DEFAULT_PERIOD: PeriodValue = '30';

export const DEVICES = ['Celular', 'Computadora', 'Tablet'] as const;
export const UNKNOWN = 'sin-dato';

const countryNames = new Intl.DisplayNames(['es'], { type: 'region' });

export function countryLabel(code: string | null): string {
  if (!code) return 'Sin dato';
  return countryNames.of(code) ?? code;
}

export function periodSince(period: PeriodValue, now = new Date()): string | null {
  const days = PERIODS.find((p) => p.value === period)?.days ?? null;
  return days === null ? null : new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}

function addTo(map: Map<string, Part>, key: string, label: string, count: number) {
  const part = map.get(key);
  if (part) part.count += count;
  else map.set(key, { key, label, count });
}

function sorted(map: Map<string, Part>): Part[] {
  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
}

/** Arma una fila por red con sus países y dispositivos, aplicando los filtros de país y dispositivo. */
export function buildClickStats(breakdown: BreakdownRow[], filters: { country: string; device: string }) {
  const matches = (row: BreakdownRow) =>
    (filters.country === '' || (row.country ?? UNKNOWN) === filters.country)
    && (filters.device === '' || (row.device ?? UNKNOWN) === filters.device);

  // Los países que se pueden elegir salen de todo el período, no sólo de lo filtrado.
  const countryOptions = new Map<string, Part>();
  for (const row of breakdown) addTo(countryOptions, row.country ?? UNKNOWN, countryLabel(row.country), Number(row.clicks));

  const perDestination = new Map<string, { clicks: number; countries: Map<string, Part>; devices: Map<string, Part> }>();
  const allCountries = new Map<string, Part>();
  const allDevices = new Map<string, Part>();
  for (const row of breakdown.filter(matches)) {
    const count = Number(row.clicks);
    const entry = perDestination.get(row.destination) ?? { clicks: 0, countries: new Map(), devices: new Map() };
    entry.clicks += count;
    addTo(entry.countries, row.country ?? UNKNOWN, countryLabel(row.country), count);
    addTo(entry.devices, row.device ?? UNKNOWN, row.device ?? 'Sin dato', count);
    perDestination.set(row.destination, entry);
    addTo(allCountries, row.country ?? UNKNOWN, countryLabel(row.country), count);
    addTo(allDevices, row.device ?? UNKNOWN, row.device ?? 'Sin dato', count);
  }

  const rows: DestinationRow[] = OUTBOUND_DESTINATIONS
    .map((destination) => {
      const entry = perDestination.get(destination);
      return {
        destination,
        clicks: entry?.clicks ?? 0,
        countries: entry ? sorted(entry.countries) : [],
        devices: entry ? sorted(entry.devices) : [],
      };
    })
    .filter((row) => row.destination !== 'Otro' || row.clicks > 0)
    .sort((a, b) => b.clicks - a.clicks);

  return {
    rows,
    total: rows.reduce((sum, row) => sum + row.clicks, 0),
    countries: sorted(allCountries),
    devices: sorted(allDevices),
    countryOptions: sorted(countryOptions),
  };
}
