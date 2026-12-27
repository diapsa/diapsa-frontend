"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Detrás de la puerta los sensores están apagados; al llegar a verla, se encienden una vez. Sin JavaScript, ya están encendidos. */
export default function EnciendePuerta({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const [encendida, setEncendida] = useState(true);

  useEffect(() => {
    if (!caja.current) return;
    let espera = 0;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return setEncendida(false);
        mira.disconnect();
        espera = window.setTimeout(() => setEncendida(true), 700);
      },
      { threshold: 0.7 },
    );
    mira.observe(caja.current);
    return () => {
      mira.disconnect();
      clearTimeout(espera);
    };
  }, []);

  return (
    <div ref={caja} data-encendida={encendida ? "si" : "no"}>
      {children}
    </div>
  );
}
