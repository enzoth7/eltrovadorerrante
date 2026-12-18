'use client';

import { useEffect } from 'react';
import { destinationFor } from '@/lib/outbound-clicks';

// Cuenta los clics en enlaces que salen de la web (redes, Spotify, correo).
// Un solo listener para toda la página: no hace falta tocar cada botón.
export function OutboundClickTracker() {
  useEffect(() => {
    function record(event: MouseEvent) {
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (window.location.pathname.startsWith('/admin')) return;

      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;

      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      const destination = destinationFor(url, window.location.host);
      if (!destination) return;

      const body = JSON.stringify({ destination, page: window.location.pathname });
      const sent = typeof navigator.sendBeacon === 'function'
        && navigator.sendBeacon('/api/clic', new Blob([body], { type: 'application/json' }));
      if (!sent) {
        void fetch('/api/clic', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {});
      }
    }

    document.addEventListener('click', record, { capture: true });
    document.addEventListener('auxclick', record, { capture: true });
    return () => {
      document.removeEventListener('click', record, { capture: true });
      document.removeEventListener('auxclick', record, { capture: true });
    };
  }, []);

  return null;
}
