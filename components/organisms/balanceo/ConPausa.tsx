"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import css from "./balanceo.module.css";

/**
 * ConPausa
 * Un dibujo en movimiento con el mismo botón de los videos de al lado. Se
 * detiene solo cuando no está en pantalla.
 */
export default function ConPausa({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const [fuera, setFuera] = useState(false);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (!caja.current) return;
    const observador = new IntersectionObserver(([aviso]) => setFuera(!aviso.isIntersecting), { threshold: 0.35 });
    observador.observe(caja.current);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={caja} className="absolute inset-0">
      <div className={`h-full w-full ${pausa || fuera ? css.pausa : ""}`}>{children}</div>
      <button
        type="button"
        onClick={() => setPausa(!pausa)}
        aria-label={pausa ? "Reproducir la animación" : "Pausar la animación"}
        className="absolute right-2 top-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-primary/80 text-white transition-colors hover:bg-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:hidden"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          {pausa ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
        </svg>
      </button>
    </div>
  );
}
