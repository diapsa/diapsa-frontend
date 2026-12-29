"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Lo que se ve desalineado antes de corregirse, en ms. */
const ESPERA = 1600;

/**
 * Al llegar, la máquina de adentro está desalineada y se corrige una sola vez.
 * Sin JavaScript o con movimiento reducido se ve ya en línea.
 */
export default function SeAlinea({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.antes = "";
    let espera: ReturnType<typeof setTimeout>;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        espera = setTimeout(() => delete el.dataset.antes, ESPERA);
      },
      { threshold: 0.6 },
    );
    mira.observe(el);
    return () => {
      mira.disconnect();
      clearTimeout(espera);
      delete el.dataset.antes;
    };
  }, []);
  return <div ref={caja}>{children}</div>;
}
