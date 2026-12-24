"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { webglPorSoftware } from "@/lib/webgl";

/**
 * EscenaHero
 * La escena 3D de la portada (propuesta 2026-12-24). Sustituye en el Hero a
 * EscenaDolor, que sigue en la página de monitoreo de condición.
 *
 * El póster es el primer cuadro de la propia escena, así que el cambio de
 * imagen fija a 3D no se nota. Igual que antes, la escena espera a que la
 * persona se mueva en la página y no se monta si el navegador dibuja WebGL
 * por software: ahí se queda el póster.
 */

export type VarianteHero = "ronda" | "radiografia";

const VARIANTES: Record<VarianteHero, { cargar: () => Promise<(three: typeof import("three"), el: HTMLElement) => () => void>; poster: string; alt: string }> = {
  ronda: {
    cargar: () => import("@/lib/escena-hero-ronda").then((m) => m.montarHeroRonda),
    poster: "/images/hero/escena-ronda.webp",
    alt: "Planta en 3D con cinco equipos medidos por vibraciones, temperatura, ultrasonido, aceite y energía, y sus hallazgos en IDAP",
  },
  radiografia: {
    cargar: () => import("@/lib/escena-hero-radiografia").then((m) => m.montarHeroRadiografia),
    poster: "/images/hero/escena-radiografia.webp",
    alt: "Motor y bomba en 3D vistos por dentro, con un rodamiento dañado que se detecta antes de la falla",
  },
};

const EVENTOS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

export default function EscenaHero({ variante }: { variante: VarianteHero }) {
  const { cargar, poster, alt } = VARIANTES[variante];
  const cuadro = useRef<HTMLDivElement>(null);
  const [montada, setMontada] = useState(false);

  useEffect(() => {
    const root = cuadro.current;
    if (!root) return;
    let cancelado = false;
    let limpiar: (() => void) | undefined;
    const quitar = () => EVENTOS.forEach((e) => window.removeEventListener(e, activar));
    const montar = () =>
      Promise.all([import("three"), cargar()])
        .then(([THREE, montarEscena]) => {
          if (cancelado) return;
          limpiar = montarEscena(THREE, root);
          root.dataset.escena = "montada";
          setMontada(true);
        })
        .catch((e) => {
          root.dataset.escena = "error";
          console.warn("[eschero] la escena no pudo montarse:", e);
        });
    function activar() {
      quitar();
      if (webglPorSoftware()) return;
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(montar, { timeout: 2500 });
      else setTimeout(montar, 300);
    }
    EVENTOS.forEach((e) => window.addEventListener(e, activar, { passive: true }));
    return () => {
      cancelado = true;
      quitar();
      limpiar?.();
      setMontada(false);
    };
  }, [cargar]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[14px] bg-[#f3f6f8] shadow-2xl ring-1 ring-white/10">
      <div ref={cuadro} className="absolute inset-0" role="img" aria-label={alt} />
      <Image
        src={poster}
        alt=""
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        priority
        className={`object-cover transition-opacity duration-500 ${montada ? "pointer-events-none opacity-0" : "opacity-100"}`}
      />
    </div>
  );
}
