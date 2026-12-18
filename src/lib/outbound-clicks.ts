// Destinos que cuenta el registro de clics hacia afuera de la web.
// La lista tiene que coincidir con el check de la tabla public.outbound_clicks.
export const OUTBOUND_DESTINATIONS = [
  'Instagram',
  'VSCO',
  'Pinterest',
  'Spotify',
  'TikTok',
  'Goodreads',
  'Letterboxd',
  'Steam',
  'MyAnimeList',
  'Serializd',
  'Correo',
  'Otro',
] as const;

export type OutboundDestination = (typeof OUTBOUND_DESTINATIONS)[number];

const HOSTS: ReadonlyArray<[string, OutboundDestination]> = [
  ['instagram.com', 'Instagram'],
  ['vsco.co', 'VSCO'],
  ['pinterest.com', 'Pinterest'],
  ['spotify.com', 'Spotify'],
  ['tiktok.com', 'TikTok'],
  ['goodreads.com', 'Goodreads'],
  ['letterboxd.com', 'Letterboxd'],
  ['steamcommunity.com', 'Steam'],
  ['myanimelist.net', 'MyAnimeList'],
  ['serializd.com', 'Serializd'],
];

export type ClickDevice = 'Celular' | 'Computadora' | 'Tablet';

/** Sólo la categoría del dispositivo, a partir del navegador. Null para robots. */
export function deviceFor(userAgent: string): ClickDevice | null {
  if (!userAgent || /bot|crawl|spider|slurp|preview|headless/i.test(userAgent)) return null;
  if (/ipad|tablet|kindle|silk|playbook/i.test(userAgent) || (/android/i.test(userAgent) && !/mobile/i.test(userAgent))) return 'Tablet';
  if (/mobi|iphone|ipod|android|windows phone/i.test(userAgent)) return 'Celular';
  return 'Computadora';
}

/** Código de país de dos letras que agrega Vercel a cada pedido, o null si no viene. */
export function countryFor(header: string | null): string | null {
  const code = header?.trim().toUpperCase() ?? '';
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

export function isOutboundDestination(value: unknown): value is OutboundDestination {
  return typeof value === 'string' && (OUTBOUND_DESTINATIONS as readonly string[]).includes(value);
}

/** Devuelve a qué destino va un enlace, o null si no sale de la web. */
export function destinationFor(url: URL, ownHost: string): OutboundDestination | null {
  if (url.protocol === 'mailto:') return 'Correo';
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.host === ownHost) return null;

  const host = url.hostname.toLowerCase();
  for (const [domain, destination] of HOSTS) {
    if (host === domain || host.endsWith(`.${domain}`)) return destination;
  }
  return 'Otro';
}
