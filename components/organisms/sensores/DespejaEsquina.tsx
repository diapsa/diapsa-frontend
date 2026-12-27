"use client";

import { useEffect } from "react";

/**
 * El botón flotante de WhatsApp se quita mientras tiene debajo algo marcado con
 * data-despeja (las alarmas, el control del límite, el resultado del caso) y
 * vuelve en cuanto pasa. Solo actúa en esta página.
 */
export default function DespejaEsquina() {
  useEffect(() => {
    const raiz = document.documentElement;
    const debajo = new Set<Element>();
    const mira = new IntersectionObserver(
      (vistas) => {
        for (const v of vistas) debajo[v.isIntersecting ? "add" : "delete"](v.target);
        raiz.toggleAttribute("data-esquina", debajo.size > 0);
      },
      /* de la pantalla, solo la esquina donde vive el botón */
      { rootMargin: "-88% 0px 0px -78%" },
    );
    document.querySelectorAll("[data-despeja]").forEach((e) => mira.observe(e));
    return () => {
      mira.disconnect();
      raiz.removeAttribute("data-esquina");
    };
  }, []);

  return <style>{'a[aria-label="Escríbenos por WhatsApp"].fixed{transition:opacity .2s,visibility .2s,transform .2s}html[data-esquina] a[aria-label="Escríbenos por WhatsApp"].fixed{opacity:0;visibility:hidden}'}</style>;
}
