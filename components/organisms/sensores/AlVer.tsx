"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** El dibujo se mueve una vez, cuando se llega a él. Sin JavaScript queda ya terminado. */
export default function AlVer({ children, className, parte = 0.35 }: { children: ReactNode; className?: string; parte?: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState<"si" | "no" | undefined>();

  useEffect(() => {
    if (!caja.current) return;
    const mira = new IntersectionObserver(
      ([v]) => {
        setVisto(v.isIntersecting ? "si" : "no");
        if (v.isIntersecting) mira.disconnect();
      },
      { threshold: parte },
    );
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, [parte]);

  return (
    <div ref={caja} data-visto={visto} className={className}>
      {children}
    </div>
  );
}
