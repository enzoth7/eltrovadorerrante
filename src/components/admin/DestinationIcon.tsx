import Image from 'next/image';
import type { OutboundDestination } from '@/lib/outbound-clicks';

// Los mismos íconos del pie de página, en negro.
const ICONS: Partial<Record<OutboundDestination, string>> = {
  Instagram: '/icons/instagram.svg',
  VSCO: '/icons/vsco.svg',
  Pinterest: '/icons/pinterest.svg',
  Spotify: '/icons/spotify.svg',
  TikTok: '/icons/tiktok.svg',
  Goodreads: '/icons/goodreads-mark.svg',
  Steam: '/icons/steam.svg',
  MyAnimeList: '/icons/myanimelist.svg',
  Serializd: '/icons/serializd.svg',
};

export function DestinationIcon({ destination }: { destination: OutboundDestination }) {
  const src = ICONS[destination];
  if (src) {
    return <Image src={src} alt="" width={24} height={24} className="h-6 w-6 shrink-0 object-contain brightness-0" />;
  }

  if (destination === 'Letterboxd') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor" stroke="#fff" strokeWidth="1.2">
        <circle cx="5" cy="12" r="4.4" />
        <circle cx="12" cy="12" r="4.4" />
        <circle cx="19" cy="12" r="4.4" />
      </svg>
    );
  }

  // Correo y otros enlaces no tienen ícono de red: un sobre y un globo simples.
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {destination === 'Correo' ? (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
          <path d="m3.5 6 8.5 7 8.5-7" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </>
      )}
    </svg>
  );
}
