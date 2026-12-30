"use client";

import { useEffect, useRef, useState } from "react";

/**
 * EscenaIdapHero
 * La planta en 3D del inicio de /servicios/idap (lib/escena-idap-gemelo.js) con
 * el estado de cada equipo.
 *
 * Three.js entra por import dinámico y se limpia al desmontar. Mientras carga, o
 * si no hay WebGL, se ve debajo la imagen que ponga el padre: `desde` es el
 * segundo en que arranca, para que coincida con ella, y `alMontar` avisa cuando
 * la escena ya está dibujada y entrega con qué saltar a otro segundo.
 */

export default function EscenaIdapHero({ desde, alMontar }: { desde?: number; alMontar?: (salta: (s: number) => void) => void }) {
  const cuadro = useRef<HTMLDivElement>(null);
  const [montada, setMontada] = useState(false);
  const aviso = useRef(alMontar);

  useEffect(() => {
    const root = cuadro.current;
    if (!root) return;
    let cancelado = false;
    let iniciada = false;
    let limpiar: (() => void) | null = null;

    const iniciar = () => {
      if (iniciada || cancelado) return;
      iniciada = true;
      observador.disconnect();
      window.removeEventListener("scroll", comprobar);
      Promise.all([import("three"), import("@/lib/escena-idap-gemelo")])
        .then(([THREE, { montarEscenaIdapGemelo }]) => {
          if (cancelado) return;
          try {
            // las etiquetas con la tipografía del sitio
            limpiar = montarEscenaIdapGemelo(THREE, root, { fuente: getComputedStyle(document.body).fontFamily });
            const raiz = root.querySelector<HTMLElement & { seek?: (s: number) => void }>(".ih-raiz");
            const salta = (s: number) => raiz?.seek?.(s);
            if (desde !== undefined) salta(desde);
            setMontada(true);
            aviso.current?.(salta);
          } catch (e) {
            console.warn("[escena idap] no pudo montarse:", e);
          }
        })
        .catch((e) => console.warn("[escena idap] no se pudo cargar:", e));
    };
    const comprobar = () => {
      const r = root.getBoundingClientRect();
      if (r.bottom > -200 && r.top < window.innerHeight + 200) iniciar();
    };
    const observador = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) iniciar();
    }, { rootMargin: "200px" });
    observador.observe(root);
    window.addEventListener("scroll", comprobar, { passive: true });
    comprobar();

    return () => {
      cancelado = true;
      observador.disconnect();
      window.removeEventListener("scroll", comprobar);
      limpiar?.();
    };
  }, [desde]);

  return (
    <div
      ref={cuadro}
      className={`absolute inset-0 transition-opacity duration-1000 ${montada ? "opacity-100" : "opacity-0"}`}
      aria-hidden="true"
    />
  );
}
