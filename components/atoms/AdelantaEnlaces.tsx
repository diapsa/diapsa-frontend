"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";

/**
 * AdelantaEnlaces
 * Los enlaces del sitio ya no bajan de antemano las páginas a las que llevan:
 * al abrir una lista se pedían decenas que nadie iba a visitar. En su lugar,
 * aquí se pide una página solo cuando la persona muestra interés:
 *
 * - el ratón se detiene sobre el enlace, o llega con el teclado;
 * - deja de desplazarse y se queda viendo unas tarjetas: las dos más cercanas
 *   al centro de la pantalla, hasta cuatro por página. Es lo que sirve en
 *   celular, donde el toque dura menos que una vuelta de red.
 */
const ESPERA_RATON = 60;
const ESPERA_LECTURA = 700;
const POR_PAUSA = 2;
const POR_PAGINA = 4;
/** La página completa en una sola petición; por partes, un clic temprano la pediría dos veces. */
const COMPLETA = { kind: "full" as PrefetchKind };

type Conexion = { saveData?: boolean; effectiveType?: string };

/** Ruta interna a la que lleva el enlace; nada si es la misma página, un archivo u otro sitio. */
function destinoDe(a: HTMLAnchorElement | null | undefined): string | undefined {
  if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== window.location.origin) return;
  if (a.pathname === window.location.pathname || /\.[a-z0-9]{2,5}$/i.test(a.pathname)) return;
  return a.pathname + a.search;
}

export default function AdelantaEnlaces() {
  const router = useRouter();
  const ruta = usePathname();

  useEffect(() => {
    const red = (navigator as { connection?: Conexion }).connection;
    if (red?.saveData || red?.effectiveType?.includes("2g")) return;
    const pedidas = new Set<string>();
    let espera = 0;
    let lectura = 0;
    let leidas = 0;

    const pide = (destino: string) => {
      if (pedidas.has(destino)) return false;
      pedidas.add(destino);
      router.prefetch(destino, COMPLETA);
      return true;
    };

    const alSenalar = (e: Event) => {
      if (e.type === "pointerover" && (e as PointerEvent).pointerType !== "mouse") return;
      window.clearTimeout(espera);
      const destino = destinoDe((e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]"));
      if (destino && !pedidas.has(destino)) espera = window.setTimeout(() => pide(destino), ESPERA_RATON);
    };

    const alLeer = () => {
      const { innerWidth: ancho, innerHeight: alto } = window;
      const cerca = [...document.querySelectorAll<HTMLAnchorElement>("main a[href^='/']")]
        .map((a) => ({ a, r: a.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.top < alto * 0.9 && r.bottom > alto * 0.1 && r.left < ancho && r.right > 0)
        .sort((x, y) => Math.abs(x.r.top + x.r.bottom - alto) - Math.abs(y.r.top + y.r.bottom - alto));
      let van = 0;
      for (const { a } of cerca) {
        if (van >= POR_PAUSA || leidas >= POR_PAGINA) return;
        const destino = destinoDe(a);
        if (destino && pide(destino)) {
          van++;
          leidas++;
        }
      }
    };
    const alDesplazar = () => {
      window.clearTimeout(lectura);
      if (leidas < POR_PAGINA) lectura = window.setTimeout(alLeer, ESPERA_LECTURA);
    };

    document.addEventListener("pointerover", alSenalar, { passive: true });
    document.addEventListener("focusin", alSenalar);
    window.addEventListener("scroll", alDesplazar, { passive: true });
    // quien bajó antes de que esto escuchara también está leyendo
    if (window.scrollY > 0) alDesplazar();
    return () => {
      window.clearTimeout(espera);
      window.clearTimeout(lectura);
      document.removeEventListener("pointerover", alSenalar);
      document.removeEventListener("focusin", alSenalar);
      window.removeEventListener("scroll", alDesplazar);
    };
  }, [router, ruta]);

  return null;
}
