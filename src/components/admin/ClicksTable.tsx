import { Fragment } from 'react';
import { DestinationIcon } from '@/components/admin/DestinationIcon';
import type { DestinationRow, Part } from '@/lib/click-stats';

const MAX_PARTS = 4;

function Parts({ parts }: { parts: Part[] }) {
  if (parts.length === 0) return null;
  const shown = parts.slice(0, MAX_PARTS);
  const rest = parts.length - shown.length;
  return (
    <span className="text-base leading-7">
      {shown.map((part, index) => (
        <Fragment key={part.key}>
          {index > 0 && ', '}
          <span className="whitespace-nowrap">
            {part.label} <span className="font-semibold tabular-nums">{part.count}</span>
          </span>
        </Fragment>
      ))}
      {rest > 0 && <span className="text-black/55"> y {rest} más</span>}
    </span>
  );
}

type Props = { rows: DestinationRow[]; total: number; countries: Part[]; devices: Part[] };

function Name({ row }: { row: DestinationRow }) {
  return (
    <span className="flex items-center gap-3 text-lg font-bold text-blue">
      <DestinationIcon destination={row.destination} />
      {row.destination}
    </span>
  );
}

function Details({ countries, devices }: { countries: Part[]; devices: Part[] }) {
  if (countries.length === 0 && devices.length === 0) return null;
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 pl-9">
      <dt className="pt-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-black/55">Países</dt>
      <dd className="min-w-0"><Parts parts={countries} /></dd>
      <dt className="pt-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-black/55">Dispositivos</dt>
      <dd className="min-w-0"><Parts parts={devices} /></dd>
    </dl>
  );
}

export function ClicksTable({ rows, total, countries, devices }: Props) {
  return (
    <>
      {/* Celular: una ficha por red, con países y dispositivos debajo */}
      <ul className="border-t border-black md:hidden">
        {rows.map((row) => (
          <li key={row.destination} className="border-b border-black/20 py-4">
            <div className="flex items-center justify-between gap-4">
              <Name row={row} />
              <span className={`text-lg tabular-nums ${row.clicks === 0 ? 'text-black/35' : ''}`}>{row.clicks}</span>
            </div>
            <Details countries={row.countries} devices={row.devices} />
          </li>
        ))}
        <li className="border-t border-black py-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-[0.12em]">Total</span>
            <span className="text-lg font-semibold tabular-nums">{total}</span>
          </div>
          <Details countries={countries} devices={devices} />
        </li>
      </ul>

      {/* Computadora: tabla con columnas fijas, así no se mueven al filtrar */}
      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[9%]" />
          <col className="w-[42%]" />
          <col className="w-[27%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-black text-xs font-semibold uppercase tracking-[0.12em]">
            <th className="py-4 pr-6">Red</th>
            <th className="px-6 py-4 text-right">Clics</th>
            <th className="px-6 py-4">Países</th>
            <th className="py-4 pl-6">Dispositivos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.destination} className="border-b border-black/20 align-top">
              <td className="py-4 pr-6"><Name row={row} /></td>
              <td className={`px-6 py-4 text-right text-lg tabular-nums ${row.clicks === 0 ? 'text-black/35' : ''}`}>{row.clicks}</td>
              <td className="px-6 py-4"><Parts parts={row.countries} /></td>
              <td className="py-4 pl-6"><Parts parts={row.devices} /></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-black">
            <td className="py-4 pr-6 text-xs font-semibold uppercase tracking-[0.12em]">Total</td>
            <td className="px-6 py-4 text-right text-lg font-semibold tabular-nums">{total}</td>
            <td className="px-6 py-4"><Parts parts={countries} /></td>
            <td className="py-4 pl-6"><Parts parts={devices} /></td>
          </tr>
        </tfoot>
      </table>
    </>
  );
}
