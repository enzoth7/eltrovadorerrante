"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { GalleryItemData } from "./gallery-animation";

// Celular: cada tarjeta queda fija debajo del menú y la siguiente sube y la tapa.
// La que queda debajo se achica y se oscurece; asoma su borde superior y se ve la pila.
const STICKY_TOP = 86; // menú fijo (62 px) + aire
const STACK_STEP = 12; // borde que asoma de cada tarjeta tapada
const SCALE_STEP = 0.06; // 1 tarjeta encima: 94 %; 2 o más: 88 %
const MAX_DEPTH = 2;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Oscurecido según cuántas tarjetas tiene encima: 0 → 0, 1 → 0.3, 2 → 0.5
const dimFor = (depth: number) => (depth <= 1 ? depth * 0.3 : 0.3 + (depth - 1) * 0.2);

interface StackedPhotoCardsProps {
  items: GalleryItemData[];
  className?: string;
}

export function StackedPhotoCards({ items, className = "" }: StackedPhotoCardsProps) {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const cards = cardRefs.current;
      const dims = dimRefs.current;
      const first = cards[0];

      if (reduceMotion.matches || !first || first.offsetParent === null) {
        cards.forEach((card, index) => {
          if (card) card.style.transform = "";
          const dim = dims[index];
          if (dim) dim.style.opacity = "0";
        });
        return;
      }

      const height = first.offsetHeight;
      const tops = cards.map((card) => card?.getBoundingClientRect().top ?? 0);

      // Cuánto tapó la tarjeta k a la anterior: 0 cuando llega a su borde inferior, 1 cuando se fija.
      const cover = tops.map((top, k) => {
        if (k === 0) return 0;
        const rest = STICKY_TOP + k * STACK_STEP;
        const start = rest - STACK_STEP + height;
        return clamp((start - top) / (start - rest), 0, 1);
      });

      cards.forEach((card, index) => {
        if (!card) return;
        let depth = 0;
        for (let k = index + 1; k < cards.length; k += 1) depth += cover[k];
        depth = Math.min(depth, MAX_DEPTH);
        card.style.transform = depth > 0 ? `scale(${1 - SCALE_STEP * depth})` : "";
        const dim = dims[index];
        if (dim) dim.style.opacity = String(dimFor(depth));
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduceMotion.addEventListener("change", schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduceMotion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {items.map((item, index) => (
        <div
          key={item.src}
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
          className="sticky origin-top motion-reduce:static"
          style={{ top: STICKY_TOP + index * STACK_STEP }}
        >
          <article className="relative h-[min(30rem,calc(100svh-8.5rem))] overflow-hidden bg-blue">
            <Image src={item.src} alt={item.title} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_20%,rgb(0_0_0/0.6)_50%,rgb(0_0_0/0.9))]" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <h3 className="text-xl font-bold uppercase leading-6">{item.title}</h3>
              <p className="font-article mt-2.5 text-[0.9375rem] leading-6 text-white/90">{item.description}</p>
            </div>
            <div
              ref={(node) => {
                dimRefs.current[index] = node;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black opacity-0"
            />
          </article>
        </div>
      ))}
    </div>
  );
}
