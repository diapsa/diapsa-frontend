"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * EscenaDolor
 * La escena 3D de "¿Te suena familiar?" en la página general de monitoreo
 * de condición: la misma planta con dos historias, una por pestaña.
 *
 * Mismo montaje que las demás escenas: la lógica vive en lib/escena-dolor.js
 * (diseño en docs/designs/te-suena-familiar-escena.html), Three.js se carga
 * por import dinámico cerca de la pantalla y todo se limpia al desmontar.
 * Cuando cambia la pestaña no se vuelve a montar: se le pide a la escena que
 * cambie de historia con limpiar.modo().
 */

type Modo = "sin" | "con";
type Limpieza = (() => void) & { modo?: (m: Modo) => void };

const ETIQUETAS: Record<Modo, string> = {
  sin: "Planta sin predictivo: un motor empieza a fallar sin que nadie lo vea, la línea se para y llega el correctivo de emergencia. Con predictivo, la misma falla se detecta semanas antes.",
  con: "Planta con cientos de activos: dos técnicos no terminan la ruta, SAP, SCADA, el CMMS y Excel acumulan datos sin decisión y un equipo se pone en rojo sin que nadie lo note. El analista de DIAPSA recorre toda la ruta y deja tres hallazgos priorizados en IDAP.",
};

type Props = {
  modo: Modo;
  /** Segundo de la historia en que arranca (la portada empieza en el cierre). */
  inicio?: number;
  /** Imagen fija para pantallas chicas: en celular no se monta Three.js
      (Clarity, 2026-10-05: INP de 590 ms y LCP de 5.4 s en la portada). */
  poster?: { src: string; alt: string };
};

export default function EscenaDolor({ modo, inicio = 0, poster }: Props) {
  const cuadro = useRef<HTMLDivElement>(null);
  const escena = useRef<Limpieza | null>(null);
  const modoInicial = useRef(modo);
  const inicioRef = useRef(inicio);
  const [montada, setMontada] = useState(false);
  // undefined mientras no se sabe el ancho (servidor); true en celular
  const [chica, setChica] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    if (!poster) return setChica(false);
    const mq = window.matchMedia("(max-width: 1023px)");
    setChica(mq.matches);
  }, [poster]);

  // Con póster (la portada), la escena espera a que la persona se mueva en
  // la página: hasta entonces se ve el póster. PageSpeed (2026-12-09) daba
  // 3570 ms de bloqueo en escritorio y casi todo era esta escena, que se
  // montaba sola a los 2.5 s y dibujaba cada cuadro en el procesador. Si el
  // navegador dibuja WebGL por software (sin tarjeta de video), la escena no
  // se monta y se queda el póster: ahí cada cuadro congela la página.
  const conPoster = !!poster;
  const [lista, setLista] = useState(!conPoster);
  useEffect(() => {
    if (!conPoster || chica !== false) return;
    const eventos = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    const quitar = () => eventos.forEach((e) => window.removeEventListener(e, activar));
    function activar() {
      quitar();
      if (!webglPorSoftware()) setLista(true);
    }
    eventos.forEach((e) => window.addEventListener(e, activar, { passive: true }));
    return quitar;
  }, [conPoster, chica]);

  useEffect(() => {
    const root = cuadro.current;
    if (!root || chica !== false || !lista) return;
    let cancelado = false;
    let iniciada = false;

    const iniciar = () => {
      if (iniciada || cancelado) return;
      iniciada = true;
      observador.disconnect();
      window.removeEventListener("scroll", comprobar);
      window.removeEventListener("resize", comprobar);
      root.dataset.escena = "cargando";
      // Se carga cuando el navegador está libre, para no competir con la
      // primera pintura ni con el primer toque
      const cuandoLibre = (fn: () => void) =>
        typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 300);
      cuandoLibre(() => Promise.all([import("three"), import("@/lib/escena-dolor")])
        .then(([THREE, { montarEscenaDolor }]) => {
          if (cancelado) return;
          try {
            escena.current = montarEscenaDolor(THREE, root, { modo: modoInicial.current, inicio: inicioRef.current });
            root.dataset.escena = "montada";
            setMontada(true);
          } catch (e) {
            root.dataset.escena = "error";
            console.warn("[escdolor] la escena no pudo montarse:", e);
          }
        })
        .catch((e) => {
          root.dataset.escena = "error";
          console.warn("[escdolor] no se pudo cargar la escena:", e);
        }));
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
      escena.current?.();
      escena.current = null;
    };
  }, [chica, lista]);

  // Cambio de pestaña: la escena ya montada cambia de historia; si todavía
  // no carga, arrancará con el modo que tenga en ese momento.
  useEffect(() => {
    modoInicial.current = modo;
    escena.current?.modo?.(modo);
  }, [modo]);

  if (poster && chica !== false) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] shadow-2xl ring-1 ring-white/10">
        <Image src={poster.src} alt={poster.alt} fill sizes={TAMANOS_POSTER} priority className="object-cover" />
      </div>
    );
  }

  const lienzo = (
    <div
      ref={cuadro}
      className="w-full"
      style={{
        aspectRatio: montada ? undefined : "16 / 9",
        background: montada ? undefined : "#f3f6f8",
        borderRadius: 14,
      }}
      role="img"
      aria-label={ETIQUETAS[modo]}
    />
  );
  if (!poster) return lienzo;

  // Escritorio con póster: el póster tapa el lienzo hasta que la escena se
  // monta y entonces se desvanece. Mismo src y sizes que arriba, así el
  // navegador reutiliza la imagen que ya bajó.
  return (
    <div className="relative w-full">
      {lienzo}
      <div
        aria-hidden="true"
        className={`absolute inset-0 overflow-hidden rounded-[14px] shadow-2xl ring-1 ring-white/10 transition-opacity duration-700 ${
          montada ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <Image src={poster.src} alt="" fill sizes={TAMANOS_POSTER} priority className="object-cover" />
      </div>
    </div>
  );
}

const TAMANOS_POSTER = "(min-width: 1024px) 50vw, 100vw";

/** true si WebGL no tiene tarjeta de video detrás (o no hay WebGL). */
function webglPorSoftware(): boolean {
  try {
    const c = document.createElement("canvas");
    // Con esta opción el navegador niega el contexto si dibujaría por software.
    const gl = c.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return true;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const nombre = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nombre);
  } catch {
    return true;
  }
}
