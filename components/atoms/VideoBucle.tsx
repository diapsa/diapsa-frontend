"use client";

import { useEffect, useRef, useState } from "react";

/**
 * VideoBucle
 * Video corto en bucle al estilo Fracttal: sin sonido ni controles, con su
 * imagen fija mientras carga. Se pausa fuera de pantalla y se reanuda al
 * volver. Con prefers-reduced-motion se queda en la imagen fija.
 *
 * El video y su imagen se piden hasta que falta más o menos una pantalla para
 * verlos (2026-12-24). Antes bajaban todos al abrir la página y le quitaban la
 * conexión al título y a la escena 3D: en 4G lento, la de sensores de
 * vibración tardaba de 12 a 16 s, y sin esa descarga, de 6 a 8. La imagen, que
 * pesa poco, se adelanta: a dos pantallas de distancia o unos segundos después
 * de cargar la página, para que nadie encuentre el recuadro vacío.
 * "inmediato" es para el video que ya está a la vista al abrir.
 */
type Props = { src: string; poster: string; descripcion: string; className?: string; inmediato?: boolean };

export default function VideoBucle({ src, poster, descripcion, className = "", inmediato = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [cerca, setCerca] = useState(inmediato);
  const [conImagen, setConImagen] = useState(inmediato);
  const [quieto, setQuieto] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // El navegador puede juntar varios avisos en uno, del más viejo al más
    // nuevo: basta con que alguno diga que ya está cerca.
    const alAcercarse = (margen: string, hacer: () => void) => {
      const o = new IntersectionObserver(
        (avisos) => {
          if (!avisos.some((e) => e.isIntersecting)) return;
          o.disconnect();
          hacer();
        },
        { rootMargin: margen },
      );
      o.observe(v);
      return o;
    };
    const cercanos = [
      alAcercarse("200% 0px", () => setConImagen(true)),
      alAcercarse("100% 0px", () => {
        if (reducido) setQuieto(true);
        setConImagen(true);
        setCerca(true);
      }),
    ];
    let espera = 0;
    const alCargar = () => {
      espera = window.setTimeout(() => setConImagen(true), 4000);
    };
    if (document.readyState === "complete") alCargar();
    else window.addEventListener("load", alCargar, { once: true });
    const limpiar = () => {
      cercanos.forEach((o) => o.disconnect());
      window.removeEventListener("load", alCargar);
      window.clearTimeout(espera);
    };
    if (reducido) {
      v.pause();
      return limpiar;
    }
    const observador = new IntersectionObserver(
      (avisos) => {
        const e = avisos[avisos.length - 1];
        visible.current = e.isIntersecting;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 },
    );
    observador.observe(v);
    return () => {
      limpiar();
      observador.disconnect();
    };
  }, []);

  // Si al llegar el video ya estaba a la vista (saltos con un enlace), arranca aquí
  useEffect(() => {
    if (cerca && visible.current) ref.current?.play().catch(() => {});
  }, [cerca]);

  return (
    <video
      ref={ref}
      className={className}
      src={cerca && !quieto ? src : undefined}
      poster={conImagen ? poster : undefined}
      autoPlay={inmediato}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={descripcion}
    />
  );
}
