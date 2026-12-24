"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * EscenaRiel
 * "Cámara sobre riel": la banda transportadora y la cámara que la recorre con
 * cámara visible, térmica y micrófono; el rodillo caliente, la revisión del
 * experto y el rodillo cambiado en la siguiente ronda. Sustituye al dibujo
 * plano que hubo antes, de donde vienen la historia y los textos.
 *
 * Mismo montaje que EscenaHuella y EscenaTermicas: la lógica vive en
 * lib/escena-riel.js, Three.js se carga por import dinámico cerca de la
 * pantalla y todo se limpia al desmontar. La foto es opcional: sin ella,
 * mientras carga se queda el fondo claro.
 */

type Props = {
  foto?: { src: string; alt: string };
  pie?: string;
};

export default function EscenaRiel({ foto, pie }: Props) {
  const cuadro = useRef<HTMLDivElement>(null);
  const [montada, setMontada] = useState(false);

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
      window.removeEventListener("resize", comprobar);
      root.dataset.escena = "cargando";
      Promise.all([import("three"), import("@/lib/escena-riel")])
        .then(([THREE, { montarEscenaRiel }]) => {
          if (cancelado) return;
          try {
            limpiar = montarEscenaRiel(THREE, root);
            root.dataset.escena = "montada";
            setMontada(true);
          } catch (e) {
            root.dataset.escena = "error";
            console.warn("[escrie] la escena no pudo montarse:", e);
          }
        })
        .catch((e) => {
          root.dataset.escena = "error";
          console.warn("[escrie] no se pudo cargar la escena:", e);
        });
    };
    const comprobar = () => {
      const r = root.getBoundingClientRect();
      if (r.bottom > -400 && r.top < window.innerHeight + 400) iniciar();
    };
    const observador = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) iniciar();
    }, { rootMargin: "400px" });

    root.dataset.escena = "esperando";
    observador.observe(root);
    window.addEventListener("scroll", comprobar, { passive: true });
    window.addEventListener("resize", comprobar);
    comprobar();

    return () => {
      cancelado = true;
      observador.disconnect();
      window.removeEventListener("scroll", comprobar);
      window.removeEventListener("resize", comprobar);
      limpiar?.();
    };
  }, []);

  return (
    <figure>
      <div className="relative">
        {/* Foto real, si la hay, mientras carga la escena, y si no hay WebGL */}
        {foto && !montada && (
          <div className="absolute inset-0 z-10 overflow-hidden rounded-md">
            <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" priority />
          </div>
        )}
        <div
          ref={cuadro}
          className="escrie overflow-hidden rounded-md shadow-xl ring-1 ring-black/10"
          style={{ width: "100%", aspectRatio: "4 / 3", background: "linear-gradient(180deg, #fbfcfd 0%, #eef1f4 100%)" }}
          role="img"
          aria-label="Una cámara recorre por su riel una banda transportadora con cámara visible, cámara térmica y micrófono; se detiene en un rodillo caliente, un experto confirma que el rodamiento está dañado y en la siguiente ronda el rodillo cambiado trabaja igual que los demás."
        />
      </div>
      {pie && <figcaption className="mt-3 text-justify text-xs leading-relaxed text-tertiary/80">{pie}</figcaption>}
    </figure>
  );
}
