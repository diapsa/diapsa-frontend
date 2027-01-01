"use client";

import { useEffect, useRef } from "react";

/**
 * FotosDespues
 * Va justo después de una lista con la clase FOTOS_DESPUES (lib/fotos-despues).
 * El navegador pide las fotos que faltan de un carrusel aunque estén fuera de
 * la pantalla y muy abajo; aquí dejan pasar primero la apertura de la página.
 * Se sueltan en cuanto la página cargó, o antes si la lista ya está cerca o
 * se va a imprimir, así que al llegar ya se están viendo.
 */
const TRAS_CARGAR = 200;
const TOPE_CARGA = 4000;

export default function FotosDespues() {
  const marca = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const lista = marca.current?.previousElementSibling;
    if (!lista) return;
    let espera = 0;

    const soltar = () => {
      lista.setAttribute("data-cerca", "");
      limpiar();
    };
    const alCargar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(soltar, TRAS_CARGAR);
    };
    const observador = new IntersectionObserver((avisos) => avisos.some((a) => a.isIntersecting) && soltar(), { rootMargin: "100% 0px" });
    const limpiar = () => {
      observador.disconnect();
      window.clearTimeout(espera);
      window.removeEventListener("load", alCargar);
      window.removeEventListener("beforeprint", soltar);
    };

    observador.observe(lista);
    window.addEventListener("beforeprint", soltar);
    if (document.readyState === "complete") alCargar();
    else {
      window.addEventListener("load", alCargar, { once: true });
      // una imagen atorada no debe dejar las demás sin pedir
      espera = window.setTimeout(soltar, TOPE_CARGA + TRAS_CARGAR);
    }
    return limpiar;
  }, []);

  return <span ref={marca} hidden />;
}
