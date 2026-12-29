"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Lo de adentro empieza vacío y se llena una sola vez, al llegar. Sin JavaScript o con movimiento reducido ya se ve lleno. */
export default function AlAparecer({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* si ya se estaba viendo, no se vacía */
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.antes = "";
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        delete el.dataset.antes;
      },
      { threshold: 0.35 },
    );
    mira.observe(el);
    return () => {
      mira.disconnect();
      delete el.dataset.antes;
    };
  }, []);
  return <div ref={caja}>{children}</div>;
}
