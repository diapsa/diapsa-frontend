"use client";

import { useRef, type PointerEvent } from "react";
import type { Recorrido } from "./useRecorrido";

/** Con el dedo, hasta aquí todavía puede ser que esté bajando la página. */
const DUDA = 6;

/**
 * La capa que mueve el detector: se arrastra en cualquier parte del dibujo o se
 * toca un punto. Con el dedo solo cuenta lo que va de lado, así la página se
 * sigue desplazando encima. Con teclado es un control deslizante.
 */
export default function Arrastre({ recorrido, deAncho, etiqueta, valor, alMover }: { recorrido: Recorrido; deAncho: (px: number) => number; etiqueta: string; valor: string; alMover: () => void }) {
  const toque = useRef<{ x0: number; lleva: number; mueve: boolean } | null>(null);
  const { x, mueve, cierra, acomoda } = recorrido;
  const lugar = (e: PointerEvent<HTMLElement>) => {
    const c = e.currentTarget.getBoundingClientRect();
    return deAncho(((e.clientX - c.left) / c.width) * 720);
  };
  const suelta = (e: PointerEvent<HTMLElement>) => {
    const t = toque.current;
    toque.current = null;
    if (!t) return;
    alMover();
    if (t.mueve) acomoda();
    else acomoda(Math.max(0, Math.min(100, lugar(e))), 9);
  };
  return (
    <>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(x)}
        aria-label={etiqueta}
        aria-valuetext={valor}
        onChange={(e) => {
          alMover();
          mueve(Number(e.target.value));
          cierra();
        }}
        /* ocupa todo el dibujo y deja aire arriba: al llegar con teclado se ve también la carátula */
        className="peer pointer-events-none absolute inset-0 h-full w-full scroll-mt-76 opacity-0 lg:scroll-mt-28"
      />
      <div
        className="absolute inset-0 z-10 cursor-ew-resize touch-pan-y select-none peer-focus-visible:shadow-[inset_0_0_0_9px_var(--primary)] peer-focus-visible:outline-6 peer-focus-visible:-outline-offset-6 peer-focus-visible:outline-secondary"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const lleva = x - lugar(e);
          /* si se agarra del detector, no brinca al dedo */
          toque.current = { x0: e.clientX, lleva: Math.abs(lleva) < 14 ? lleva : 0, mueve: false };
        }}
        onPointerMove={(e) => {
          const t = toque.current;
          if (!t) return;
          if (!t.mueve) {
            if (Math.abs(e.clientX - t.x0) < DUDA) return;
            t.mueve = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            alMover();
          }
          mueve(lugar(e) + t.lleva);
        }}
        onPointerUp={suelta}
        onPointerCancel={() => {
          if (toque.current?.mueve) acomoda();
          toque.current = null;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !toque.current?.mueve) toque.current = null;
        }}
      />
    </>
  );
}
