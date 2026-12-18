'use client';

import Form from 'next/form';
import Link from 'next/link';
import { DEFAULT_PERIOD, DEVICES, PERIODS, UNKNOWN, type Part } from '@/lib/click-stats';

type Props = { period: string; country: string; device: string; countryOptions: Part[] };

const selectClass = 'mt-2 block w-full min-w-[12rem] cursor-pointer appearance-none border-b border-black bg-transparent bg-[length:12px] bg-[right_2px_center] bg-no-repeat py-2 pr-7 text-base text-black focus:outline-none focus-visible:border-blue';
const chevron = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%230F172A' stroke-width='1.6'%3E%3Cpath d='M1 1.5 6 6.5l5-5'/%3E%3C/svg%3E\")" };
const labelClass = 'text-xs font-semibold uppercase tracking-[0.12em] text-black/60';

// Filtros por período, país y dispositivo: cambian la tabla apenas elegís una opción.
export function ClickFilters({ period, country, device, countryOptions }: Props) {
  const submit = (event: React.ChangeEvent<HTMLSelectElement>) => event.currentTarget.form?.requestSubmit();
  const filtered = period !== DEFAULT_PERIOD || country !== '' || device !== '';

  return (
    <Form action="/admin/analytics" className="flex flex-wrap items-end gap-x-10 gap-y-6">
      <label className="block">
        <span className={labelClass}>Período</span>
        <select name="periodo" defaultValue={period} onChange={submit} className={selectClass} style={chevron}>
          {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>País</span>
        <select name="pais" defaultValue={country} onChange={submit} className={selectClass} style={chevron}>
          <option value="">Todos los países</option>
          {countryOptions.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          {country !== '' && !countryOptions.some((c) => c.key === country) && <option value={country}>{country === UNKNOWN ? 'Sin dato' : country}</option>}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>Dispositivo</span>
        <select name="dispositivo" defaultValue={device} onChange={submit} className={selectClass} style={chevron}>
          <option value="">Todos los dispositivos</option>
          {DEVICES.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </label>
      <button type="submit" className="sr-only">Filtrar</button>
      {filtered && (
        <Link href="/admin/analytics" className="pb-2.5 text-xs font-bold uppercase tracking-[0.1em] underline underline-offset-4 hover:text-blue">
          Quitar filtros
        </Link>
      )}
    </Form>
  );
}
