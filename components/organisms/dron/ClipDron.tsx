"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ClipDeDron } from "@/types/servicio";

/**
 * ClipDron
 * Un clip corto y en silencio de la inspección. Se descarga hasta que se ve
 * en pantalla (y hasta que la página terminó de cargar), se pausa al salir y
 * tiene su botón de pausa. En celular espera además al primer toque o
 * desplazamiento, para no gastar datos al abrir. Con movimiento reducido o ahorro de datos se queda
 * en la foto y solo corre si alguien lo pide.
 *
 * No usa VideoBucle porque aquel no tiene botón y pide el video una pantalla
 * antes de verlo. El tamaño lo pone quien lo usa: los videos son chicos y no
 * deben verse más grandes que su original.
 */
type Props = {
  clip: ClipDeDron;
  sizes: string;
  prioridad?: boolean;
  encuadre?: string;
  /** Transformación CSS desde la esquina superior izquierda, para enseñar solo una parte del cuadro. */
  acercar?: string;
};

export default function ClipDron({ clip, sizes, prioridad = false, encuadre = "50% 50%", acercar }: Props) {
  const estilo = acercar ? { objectPosition: encuadre, transform: acercar, transformOrigin: "0 0" } : { objectPosition: encuadre };
  const video = useRef<HTMLVideoElement>(null);
  const pausado = useRef(false);
  const [corre, setCorre] = useState(false);
  const [visto, setVisto] = useState(false);

  const arrancar = () => {
    const v = video.current;
    if (!v) return;
    if (!v.src) v.src = clip.src;
    v.play().catch(() => {});
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const red = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    pausado.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(red?.saveData);

    const observador = new IntersectionObserver(
      (avisos) => {
        if (!avisos[avisos.length - 1].isIntersecting) v.pause();
        else if (!pausado.current) {
          if (!v.src) v.src = clip.src;
          v.play().catch(() => {});
        }
      },
      { threshold: 0.35 },
    );
    const gestos = ["scroll", "touchstart", "keydown"] as const;
    const soltar = () => gestos.forEach((g) => window.removeEventListener(g, alMoverse));
    const alMoverse = () => {
      soltar();
      observador.observe(v);
    };
    const observar = () => {
      if (!window.matchMedia("(hover: none)").matches || window.scrollY > 0) observador.observe(v);
      else gestos.forEach((g) => window.addEventListener(g, alMoverse, { passive: true }));
    };
    if (document.readyState === "complete") observar();
    else window.addEventListener("load", observar, { once: true });
    return () => {
      window.removeEventListener("load", observar);
      soltar();
      observador.disconnect();
    };
  }, [clip.src]);

  const alternar = () => {
    pausado.current = corre;
    if (corre) video.current?.pause();
    else arrancar();
  };

  return (
    <>
      <Image
        src={clip.poster}
        alt={clip.alt}
        fill
        sizes={sizes}
        priority={prioridad}
        className="object-cover"
        style={estilo}
      />
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setCorre(true);
          setVisto(true);
        }}
        onPause={() => setCorre(false)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${visto ? "opacity-100" : "opacity-0"}`}
        style={estilo}
      />
      <button
        type="button"
        onClick={alternar}
        aria-label={corre ? "Pausar el video" : "Reproducir el video"}
        className="absolute right-2 top-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-primary/80 text-white transition-colors hover:bg-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          {corre ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </>
  );
}
