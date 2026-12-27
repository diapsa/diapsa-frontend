"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /** Dónde va el botón. */
  boton?: string;
  /** Color de fondo de la página, para que el botón se vea. */
  sobre?: "claro" | "marino";
}

/** Los dibujos de adentro se mueven solo mientras se ven, y se pueden pausar. */
export default function EnMovimiento({ children, className = "", boton = "right-1 top-1", sobre = "claro" }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const [fuera, setFuera] = useState(false);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (!caja.current) return;
    const mira = new IntersectionObserver(([v]) => setFuera(!v.isIntersecting), { threshold: 0.15 });
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, []);

  return (
    <div ref={caja} data-quieto={pausa || fuera ? "si" : undefined} className={`relative ${className}`}>
      {children}
      <button
        type="button"
        onClick={() => setPausa(!pausa)}
        aria-label={pausa ? "Reproducir la animación" : "Pausar la animación"}
        className={`vb-js absolute z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:hidden ${sobre === "claro" ? "bg-primary/80" : "bg-white/20"} ${boton}`}
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d={pausa ? "M8 5v14l11-7z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"} />
        </svg>
      </button>
    </div>
  );
}
