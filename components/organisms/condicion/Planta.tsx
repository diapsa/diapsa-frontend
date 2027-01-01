"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { webglPorSoftware } from "@/lib/webgl";
import type { EquipoPlanta, FotoPlanta } from "@/lib/condicion/planta";

/**
 * Planta
 * La apertura de Monitoreo de Condición: una planta en 3D que es a la vez el menú de
 * los diez servicios. Se elige un equipo (en la maqueta, en su etiqueta o en
 * la barra de abajo), la cámara se acerca y aparecen los servicios que lo
 * revisan, con una foto de campo de cada uno.
 *
 * En celular y tableta el orden es maqueta, equipos, técnicas y frase, todo
 * junto y en la misma pantalla: así se ve lo que cada técnica dibuja sobre el
 * equipo al tocarla. La foto va al final.
 *
 * Todo funciona sin la escena: el estado vive aquí, los enlaces están en el
 * HTML y la imagen fija es un cuadro de la propia maqueta.
 *
 * La escena pesa, así que no se pide al abrir la página (Emiliano, 2026-12-25).
 * En computadora entra con el primer movimiento de la persona, igual que la de
 * la portada (EscenaHero). En celular, tableta o con ahorro de datos, solo si
 * se toca un equipo: hasta entonces se ve la imagen fija con sus números.
 */

type Escena = {
  elegir: (id: string | null, tec: string | null) => void;
  sobre: (id: string | null) => void;
  foto: (w: number, h: number) => string;
  info: () => Record<string, number>;
  limpiar: () => void;
};

type Props = {
  equipos: EquipoPlanta[];
  migas: { label: string; link: string }[];
  /** Número de WhatsApp y el servicio del que se escribe. */
  whatsapp: { numero: string; servicio: string };
};

const POSTER = "/images/condicion/planta.webp";

/** Los movimientos que piden la escena en computadora. */
const EVENTOS = ["pointermove", "pointerdown", "keydown", "wheel", "scroll"] as const;

/** Con teléfono, tableta o ahorro de datos, la escena espera a que la toquen. */
function soloSiLaTocan() {
  const red = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(red?.saveData) || !window.matchMedia("(min-width: 1024px) and (hover: hover)").matches;
}

/** Dónde cae cada equipo en la imagen fija (en %), para acercarla sin 3D. */
const EN_POSTER: Record<string, [number, number]> = {
  bomba: [23, 50],
  compresor: [41, 57],
  reductor: [59, 66],
  ventilador: [57, 44],
  vapor: [31, 33],
  tableros: [44, 29],
  subestacion: [78, 34],
  solar: [35, 15],
  tierras: [70, 80],
};

/** Nombre corto de cada técnica, para el rótulo que va sobre el equipo. */
const ROTULO: Record<string, string> = {
  "vibraciones-mecanicas": "Vibraciones",
  "alineacion-balanceo": "Alineación láser",
  "analisis-de-ultrasonido": "Ultrasonido",
  "analisis-de-aceite": "Muestra de aceite",
  "diagnostico-de-maquinaria": "Diagnóstico integral",
  "termografia-infrarroja": "Termografía",
  "termografia-con-drones": "Vuelo térmico",
  "calidad-de-energia": "Calidad de energía",
  "tierras-fisicas": "Red de tierras",
  "arco-electrico": "Fronteras de arco",
};

const FOCO = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary";

function Flecha({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

function IconoWhatsApp() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2a9.9 9.9 0 00-8.5 15l-1.4 5 5.2-1.3A9.9 9.9 0 1012 2zm0 18a8.1 8.1 0 01-4.1-1.1l-.3-.2-3 .8.8-3-.2-.3A8.1 8.1 0 1112 20zm4.5-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 000-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.200 5.200 5.200 0 001.100 2.700 11.800 11.800 0 004.500 4c1.700.7 2.300.8 3.200.6a2.700 2.700 0 001.700-1.200 2.200 2.200 0 00.2-1.200c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

/** La foto del servicio elegido; la anterior se queda debajo mientras entra. */
function FotoCampo({ foto, className, sizes }: { foto: FotoPlanta; className: string; sizes: string }) {
  const [pila, setPila] = useState<FotoPlanta[]>([foto]);
  if (pila[pila.length - 1].src !== foto.src) setPila([pila[pila.length - 1], foto]);
  return (
    <figure className={`relative overflow-hidden bg-[#0a3a56] ${className}`}>
      {pila.map((f, i) => (
        <Image
          key={f.src}
          src={f.src}
          alt={i === pila.length - 1 ? f.alt : ""}
          fill
          sizes={sizes}
          className="object-cover motion-safe:animate-[fadeIn_.45s_ease-out]"
          style={{ objectPosition: f.pos }}
        />
      ))}
      {foto.rotulo && (
        <figcaption className="absolute left-3 top-3 rounded bg-black/70 px-2 py-1 text-xs font-semibold text-white">{foto.rotulo}</figcaption>
      )}
    </figure>
  );
}

export default function Planta({ equipos, migas, whatsapp }: Props) {
  const seccion = useRef<HTMLElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const general = useRef<HTMLDivElement>(null);
  const cerca = useRef<HTMLDivElement>(null);
  const rotulo = useRef<HTMLDivElement>(null);
  const linea = useRef<HTMLDivElement>(null);
  const pines = useRef<Record<string, HTMLElement | null>>({});
  const chips = useRef<Record<string, HTMLButtonElement | null>>({});
  const escena = useRef<Escena | null>(null);
  const cargar = useRef<() => void>(() => {});

  const [montada, setMontada] = useState(false);
  const [girada, setGirada] = useState(false);
  const [sobre, setSobre] = useState<string | null>(null);
  const [sel, setSel] = useState<{ id: string; tec: string } | null>(null);
  // El último equipo se conserva para que el panel no se vacíe al salir
  const [ultimo, setUltimo] = useState<{ id: string; tec: string }>({ id: equipos[0].id, tec: equipos[0].servicios[0].slug });
  const estado = useRef(sel);

  const elegir = useCallback(
    (id: string | null, tec?: string) => {
      const eq = equipos.find((e) => e.id === id);
      const nuevo = eq ? { id: eq.id, tec: tec ?? eq.servicios[0].slug } : null;
      estado.current = nuevo;
      setSel(nuevo);
      if (nuevo) setUltimo(nuevo);
      if (escena.current) escena.current.elegir(nuevo?.id ?? null, nuevo?.tec ?? null);
      else cargar.current();
    },
    [equipos],
  );

  useEffect(() => {
    const cont = lienzo.current;
    if (!cont) return;
    let cancelado = false;
    let pedida = false;
    let espera = 0;
    const montar = () => {
      if (pedida || cancelado) return;
      pedida = true;
      if (webglPorSoftware()) return;
      Promise.all([import("three"), import("@/lib/condicion/escena-planta")])
        .then(async ([THREE, { montarPlanta }]) => {
          if (cancelado) return;
          const api = (await montarPlanta(THREE, cont, {
            cancelada: () => cancelado,
            marcos: { general: general.current, cerca: cerca.current },
            pines: pines.current,
            rotulo: rotulo.current,
            linea: linea.current,
            alElegir: (id: string) => elegir(id),
            alPasar: (id: string | null) => setSobre(id),
            alGirar: () => setGirada(true),
          })) as Escena | null;
          if (!api) return;
          if (cancelado) return api.limpiar();
          escena.current = api;
          if (estado.current) api.elegir(estado.current.id, estado.current.tec);
          if (process.env.NODE_ENV !== "production") (window as unknown as { __planta?: Escena }).__planta = api;
          cont.dataset.escena = "montada";
          setMontada(true);
        })
        .catch((e) => {
          cont.dataset.escena = "error";
          console.warn("[planta] la escena no pudo montarse:", e);
        });
    };
    cargar.current = montar;
    const quitar = () => EVENTOS.forEach((e) => window.removeEventListener(e, alMoverse));
    function alMoverse() {
      quitar();
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(montar, { timeout: 2000 });
      else espera = window.setTimeout(montar, 300);
    }
    if (!soloSiLaTocan()) EVENTOS.forEach((e) => window.addEventListener(e, alMoverse, { passive: true }));
    return () => {
      cancelado = true;
      quitar();
      window.clearTimeout(espera);
      cargar.current = () => {};
      escena.current?.limpiar();
      escena.current = null;
      setMontada(false);
    };
  }, [elegir]);

  const abierto = sel !== null;

  // El chip del equipo elegido queda a la vista aunque se haya tocado en la maqueta
  useEffect(() => {
    const b = sel ? chips.current[sel.id] : null;
    const caja = b?.parentElement;
    if (!b || !caja || caja.scrollWidth <= caja.clientWidth) return;
    caja.scrollTo({ left: b.offsetLeft - 24, behavior: "smooth" });
  }, [sel]);

  const salir = useCallback(() => {
    const id = estado.current?.id;
    elegir(null);
    if (id) chips.current[id]?.focus({ preventScroll: true });
  }, [elegir]);

  // Escape regresa a la planta aunque el equipo se haya elegido en la maqueta
  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !seccion.current) return;
      const dentro = seccion.current.contains(document.activeElement) || document.activeElement === document.body;
      if (dentro && seccion.current.getBoundingClientRect().bottom > 0) salir();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto, salir]);

  const eq = equipos.find((e) => e.id === ultimo.id) ?? equipos[0];
  const serv = eq.servicios.find((s) => s.slug === ultimo.tec) ?? eq.servicios[0];
  const [px, py] = EN_POSTER[eq.id];
  const mensaje = `Hola, necesito información de ${whatsapp.servicio} para ${abierto ? eq.para : "mi planta"}.`;
  const urlWhatsApp = `https://wa.me/${whatsapp.numero}?text=${encodeURIComponent(mensaje)}`;
  const cotizar = abierto ? `Cotizar para ${eq.boton ?? eq.para}` : "Cotizar mi ruta";

  return (
    <section
      ref={seccion}
      aria-labelledby="planta-titulo"
      className="relative flex w-full flex-col overflow-hidden bg-primary pt-[116px] [--borde:calc(max(50%-40rem,0px)+1.5rem)] lg:block lg:h-[max(43rem,100svh)] lg:max-h-[68rem] lg:pt-[131px] 2xl:[--borde:calc(max(50%-44rem,0px)+2.5rem)]"
    >
      {/* Una sola luz detrás de la maqueta, para despegarla del azul */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_42%,#0d4766_0%,rgba(0,46,70,0)_100%)] lg:bg-[radial-gradient(48%_62%_at_66%_48%,#0d4766_0%,rgba(0,46,70,0)_100%)]"
        aria-hidden="true"
      />

      {/* La maqueta */}
      <div className="relative order-2 h-[17rem] w-full overflow-hidden sm:h-[26rem] lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-[131px] lg:h-auto">
        <div
          ref={lienzo}
          className={`absolute inset-0 overflow-hidden transition-opacity duration-500 max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_1.75rem)] ${montada ? "opacity-100" : "opacity-0"}`}
        />
        <div
          ref={general}
          className="pointer-events-none absolute inset-x-1 inset-y-2 [container-type:size] lg:bottom-[4.75rem] lg:left-[calc(var(--borde)+20.5rem)] lg:right-0 lg:top-1 xl:left-[calc(var(--borde)+22.5rem)] 2xl:left-[calc(var(--borde)+26rem)]"
        >
          <Image
            src={POSTER}
            alt="Maqueta de una planta con motor y bomba, compresor, reductor, ventilador, línea de vapor, tableros, subestación, techo solar y registro de tierras"
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 65vw, 100vw"
            className={`object-contain transition-[opacity,scale,translate] duration-700 [--cx:50%] motion-reduce:transition-none lg:[--cx:31%] ${montada ? "opacity-0" : "opacity-100"}`}
            style={{
              transformOrigin: `${px}% ${py}%`,
              scale: abierto ? "2" : "1",
              translate: abierto ? `calc(var(--cx) - ${px}%) ${50 - py}%` : "0% 0%",
            }}
          />
          {!montada && !abierto && (
            <div
              className="absolute inset-0 m-auto aspect-[1620/1000] w-[min(100cqw,calc(100cqh*1.6200))] lg:hidden"
              aria-hidden="true"
            >
              {equipos.map((e, i) => (
                <button
                  key={e.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => elegir(e.id)}
                  className="pointer-events-auto absolute flex h-6 w-6 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full bg-white text-xs font-bold text-primary shadow-[0_3px_10px_rgba(0,46,70,.3)]"
                  style={{ left: `${EN_POSTER[e.id][0]}%`, top: `${EN_POSTER[e.id][1]}%` }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          ref={cerca}
          className="pointer-events-none absolute inset-x-1 bottom-2 top-8 lg:bottom-[5.75rem] lg:left-[calc(var(--borde)+22.5rem)] lg:right-[calc(var(--borde)+15.5rem)] lg:top-2 xl:left-[calc(var(--borde)+25.5rem)] xl:right-[calc(var(--borde)+19.5rem)] 2xl:left-[calc(var(--borde)+27.5rem)] 2xl:right-[calc(var(--borde)+25.5rem)]"
        />
        {/* Etiquetas: el mismo control de la barra, sobre la maqueta */}
        <div className={`pointer-events-none absolute inset-0 overflow-hidden ${montada ? "" : "hidden"}`} aria-hidden="true">
          {equipos.map((e, i) => (
            <div
              key={e.id}
              ref={(el) => {
                pines.current[e.id] = el;
              }}
              className="absolute left-0 top-0 will-change-transform [--tallo:0px]"
            >
              <button
                type="button"
                tabIndex={-1}
                onClick={() => elegir(e.id)}
                onPointerEnter={() => escena.current?.sobre(e.id)}
                onPointerLeave={() => escena.current?.sobre(null)}
                className="pointer-events-auto absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center"
              >
                <span
                  className={`flex h-6 min-w-6 items-center justify-center whitespace-nowrap rounded-full text-xs font-bold shadow-[0_3px_10px_rgba(0,46,70,.3)] transition-colors lg:h-auto lg:px-3 lg:py-1.5 lg:text-[13px] ${
                    sobre === e.id ? "bg-secondary text-primary" : "bg-white text-primary"
                  }`}
                >
                  <span className="lg:hidden">{i + 1}</span>
                  <span className="hidden lg:inline">{e.corto}</span>
                </span>
                <span className="h-[calc(.5rem+var(--tallo))] w-0.5 bg-white lg:h-[calc(.875rem+var(--tallo))]" />
                <span className="-mt-px h-1.5 w-1.5 rounded-full bg-white" />
              </button>
            </div>
          ))}
          {/* El rótulo de la técnica y la línea que lo une a lo que se mide */}
          <div ref={linea} className="absolute max-lg:hidden left-0 top-0 h-0.5 origin-left bg-secondary opacity-0">
            <span className="absolute -right-[3px] -top-[3px] h-2 w-2 rounded-full bg-secondary ring-2 ring-primary" />
          </div>
          <div ref={rotulo} className="absolute max-lg:hidden left-0 top-0 opacity-0">
            <span className="absolute bottom-0 left-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-secondary px-3 py-1.5 text-[13px] font-bold leading-[1.125rem] text-primary">
              {ROTULO[serv.slug]}
            </span>
          </div>
        </div>
        {/* Celular y tableta: qué equipo es y cómo regresar */}
        {abierto && (
          <div className="absolute inset-x-6 top-1.5 flex items-center justify-between gap-3 lg:hidden">
            <p className="rounded-xs bg-primary px-3 py-1.5 text-sm font-extrabold text-white sm:text-base">{eq.corto}</p>
            <button
              type="button"
              onClick={salir}
              className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-xs bg-primary px-3 text-sm font-bold text-secondary ${FOCO}`}
            >
              <Flecha className="h-3.5 w-3.5 rotate-180" /> Ver la planta
            </button>
          </div>
        )}
      </div>

      {/* Portada */}
      <div className="contents lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-[5.75rem] lg:top-[calc(131px+.75rem)] lg:block">
        <div
          className={`contents lg:absolute lg:inset-y-0 lg:left-[var(--borde)] lg:flex lg:w-[25rem] lg:flex-col lg:justify-center lg:transition-[opacity,visibility] lg:duration-300 2xl:w-[29rem] ${
            abierto ? "lg:invisible lg:opacity-0" : "lg:pointer-events-auto lg:opacity-100"
          }`}
        >
          <div className="relative order-1 px-6 pb-1 pt-4 lg:p-0">
            <nav aria-label="Ruta de navegación">
              <ol className="flex flex-wrap items-center gap-x-2 text-xs text-white/70 sm:text-sm">
                {migas.map((m, i) => (
                  <li key={m.link} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {i === migas.length - 1 ? (
                      <span className="font-semibold text-white">{m.label}</span>
                    ) : (
                      <Link href={m.link} prefetch={false} className={`rounded-xs hover:text-white hover:underline ${FOCO}`}>
                        {m.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <h1
              id="planta-titulo"
              className="mt-2 text-[1.7rem] font-extrabold uppercase leading-[1.08] text-white sm:text-4xl lg:mt-4 lg:text-[2.2rem] xl:text-[2.65rem] 2xl:text-[3.1rem]"
            >
              <span className="lg:block">Monitoreo de</span> <span className="lg:block">Condición</span>{" "}
              <span className="whitespace-nowrap text-secondary lg:block">equipo por equipo</span>
            </h1>
          </div>
          <div className="relative order-6 px-6 pb-9 pt-4 lg:p-0">
            <p className={`${abierto ? "hidden lg:block" : ""} text-base leading-relaxed text-white/85 lg:mt-4 lg:max-w-[19rem] lg:text-lg xl:max-w-[24rem] 2xl:text-xl`}>
              <a href="#servicios" className={`rounded-xs font-bold text-white underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary ${FOCO}`}>
                Diez servicios
              </a>{" "}
              para conocer el estado de tu planta. Toca un equipo y mira cómo lo revisamos.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 lg:mt-6">
              <a
                href="#contacto"
                className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xs bg-secondary px-4 py-3 font-bold text-primary shadow-md transition-colors hover:bg-white sm:flex-none lg:px-7 ${FOCO}`}
              >
                {cotizar} <Flecha />
              </a>
              <a
                href={urlWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xs border border-white/40 bg-primary px-4 py-3 font-bold text-white transition-colors hover:border-secondary hover:text-secondary sm:flex-none ${FOCO}`}
              >
                <IconoWhatsApp /> WhatsApp
              </a>
            </div>
            <p className="mt-5 text-sm font-bold leading-snug text-secondary lg:mt-6">
              Analistas de vibraciones Categoría 3 <span className="max-sm:hidden" aria-hidden="true">· </span>
              <span className="max-sm:block">Más de 20 años</span>
            </p>
          </div>
        </div>
      </div>

      {/* La barra de equipos. Va antes del panel para que, al elegir con
          teclado, el siguiente paso sea lo que se acaba de abrir. */}
      <div className="relative order-3 lg:absolute lg:inset-x-0 lg:bottom-5 lg:pl-[var(--borde)] lg:pr-[calc(var(--borde)+max(0px,49.4rem-50vw))] 2xl:pr-[calc(var(--borde)+max(0px,53rem-50vw))]">
        <div
          role="group"
          aria-label="Elige un equipo de la planta"
          className="relative flex scroll-px-6 gap-2 overflow-x-auto px-6 pb-2 pt-3 [scrollbar-width:none] lg:grid lg:grid-cols-[1.25fr_1.05fr_.95fr_1fr_1.1fr_.95fr_1.1fr_1.05fr_.8fr] lg:gap-0 lg:overflow-visible lg:rounded-lg lg:border lg:border-white/25 lg:bg-primary lg:p-0"
        >
          {equipos.map((e, i) => {
            const activa = sel?.id === e.id;
            return (
              <button
                key={e.id}
                ref={(el) => {
                  chips.current[e.id] = el;
                }}
                type="button"
                aria-pressed={activa}
                onClick={() => elegir(e.id)}
                onPointerEnter={(ev) => {
                  if (ev.pointerType === "mouse") {
                    setSobre(e.id);
                    escena.current?.sobre(e.id);
                  }
                }}
                onPointerLeave={() => {
                  setSobre(null);
                  escena.current?.sobre(null);
                }}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xs border px-3.5 py-2.5 text-sm font-bold transition-colors lg:justify-center lg:rounded-none lg:border-0 lg:border-l lg:border-white/20 lg:px-1.5 lg:py-3.5 lg:text-[12px] xl:text-sm 2xl:text-[15px] lg:first:rounded-l-lg lg:first:border-l-0 lg:last:rounded-r-lg ${
                  activa ? "border-secondary bg-secondary text-primary" : "border-white/30 bg-primary text-white hover:border-white/60 lg:hover:bg-white/10"
                } ${FOCO}`}
              >
                <span className={`lg:hidden ${activa ? "text-primary/70" : "text-secondary"}`} aria-hidden="true">
                  {i + 1}
                </span>
                {e.corto}
              </button>
            );
          })}
        </div>
      </div>

      {/* Celular y tableta: las técnicas pegadas a la maqueta, la frase y la foto */}
      {abierto && (
        <div className="relative order-4 lg:hidden">
          {eq.servicios.length > 1 && (
            <div key={eq.id} role="group" aria-label={`Servicios para ${eq.nombre}`} className="relative flex gap-5 overflow-x-auto border-b border-white/20 px-6 [scrollbar-width:none]">
              {eq.servicios.map((s) => {
                const activa = s.slug === serv.slug;
                return (
                  <button
                    key={s.slug}
                    type="button"
                    aria-pressed={activa}
                    onClick={(ev) => {
                      elegir(eq.id, s.slug);
                      const b = ev.currentTarget;
                      b.parentElement?.scrollTo({ left: b.offsetLeft - 24, behavior: "smooth" });
                    }}
                    className={`shrink-0 whitespace-nowrap border-b-[3px] pb-2 pt-2.5 text-[15px] font-bold transition-colors ${
                      activa ? "border-secondary text-secondary" : "border-transparent text-white/80"
                    } focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary`}
                  >
                    {ROTULO[s.slug]}
                  </button>
                );
              })}
            </div>
          )}
          <div className="px-6 pt-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-6">
            <div className="min-h-[7.25rem]">
              <h2 className="text-lg font-extrabold leading-tight text-white">{serv.nombre}</h2>
              <p className="mt-1 text-[15px] leading-snug text-white/85">{serv.frase}</p>
              <Link
                href={serv.href}
                prefetch={false}
                className={`mt-1.5 inline-flex min-h-8 items-center gap-1.5 rounded-xs text-[15px] font-bold text-secondary underline-offset-4 hover:underline ${FOCO}`}
              >
                Ver el servicio <Flecha className="h-3.5 w-3.5" />
              </Link>
            </div>
            <FotoCampo foto={serv.foto} sizes="(min-width: 640px) 50vw, 100vw" className="mt-3 aspect-[16/10] rounded-lg sm:mt-0" />
          </div>
        </div>
      )}

      {/* Computadora: el panel del equipo y la foto de campo */}
      <div className="hidden lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-[5.75rem] lg:top-[calc(131px+.75rem)] lg:block">
        <div
          inert={!abierto || undefined}
          className={`absolute inset-y-0 left-[var(--borde)] flex w-[22rem] items-center transition-[opacity,translate] duration-300 xl:w-[25rem] 2xl:w-[27rem] ${
            abierto ? "pointer-events-auto translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
          }`}
        >
          <div className="w-full rounded-[14px] bg-primary p-5 shadow-[0_18px_50px_rgba(0,20,34,.45)]">
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 text-xl font-extrabold uppercase leading-tight text-white xl:text-2xl">{eq.nombre}</h2>
              <button
                type="button"
                onClick={salir}
                className={`-mr-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xs px-1 py-1.5 text-sm font-bold text-secondary hover:text-white ${FOCO}`}
              >
                <Flecha className="h-3.5 w-3.5 rotate-180" /> Ver la planta
              </button>
            </div>
            <ul className="mt-3 border-t border-white/15">
              {eq.servicios.map((s) => {
                const activa = s.slug === serv.slug;
                return (
                  <li key={s.slug} className={`relative border-b border-white/15 ${activa ? "bg-white/8" : ""}`}>
                    <span className={`absolute inset-y-0 left-0 w-1 ${activa ? "bg-secondary" : "bg-transparent"}`} aria-hidden="true" />
                    <div className="flex items-stretch">
                      <button
                        type="button"
                        aria-expanded={activa}
                        onClick={() => elegir(eq.id, s.slug)}
                        className={`min-w-0 flex-1 py-2 pl-4 pr-2 text-left text-[15px] font-bold leading-snug transition-colors ${
                          activa ? "text-white" : "text-white/80 hover:text-white"
                        } ${FOCO}`}
                      >
                        {s.nombre}
                      </button>
                      {!activa && (
                        <Link
                          href={s.href}
                          prefetch={false}
                          aria-label={`Ver ${s.nombre}`}
                          className={`flex w-11 items-center justify-center text-white/55 transition-colors hover:text-secondary ${FOCO}`}
                        >
                          <Flecha />
                        </Link>
                      )}
                    </div>
                    {activa && (
                      <div className="pb-3 pl-4 pr-3 motion-safe:animate-[fadeIn_.3s_ease-out]">
                        <p className="text-sm leading-snug text-white/85">{s.frase}</p>
                        <Link
                          href={s.href}
                          prefetch={false}
                          className={`mt-2 inline-flex items-center gap-1.5 rounded-xs text-sm font-bold text-secondary underline-offset-4 hover:underline ${FOCO}`}
                        >
                          Ver el servicio <Flecha className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex gap-2">
              <a
                href="#contacto"
                className={`inline-flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xs bg-secondary px-3 py-2.5 text-[15px] font-bold text-primary transition-colors hover:bg-white ${FOCO}`}
              >
                {cotizar} <Flecha />
              </a>
              <a
                href={urlWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Preguntar por WhatsApp para ${eq.para}`}
                className={`inline-flex w-12 items-center justify-center rounded-xs border border-white/40 transition-colors hover:border-secondary ${FOCO}`}
              >
                <IconoWhatsApp />
              </a>
            </div>
          </div>
        </div>

        {/* La foto de campo, grande, junto a la maqueta */}
        <div
          className={`absolute right-[var(--borde)] top-1/2 w-[15rem] -translate-y-1/2 transition-[opacity,translate] duration-500 xl:w-[19rem] 2xl:w-[25rem] ${
            abierto ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"
          }`}
          aria-hidden={!abierto}
        >
          {abierto && (
            <FotoCampo foto={serv.foto} sizes="(min-width: 1536px) 400px, 304px" className="aspect-[3/4] w-full rounded-[14px] shadow-[0_18px_50px_rgba(0,20,34,.45)]" />
          )}
        </div>
      </div>

      {/* Cómo se usa, hasta que alguien la mueve */}
      <p
        className={`pointer-events-none absolute right-6 hidden text-sm text-white/70 transition-opacity duration-300 lg:bottom-[5.4rem] lg:block ${
          montada && !abierto && !girada ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        Arrastra para girar la planta
      </p>
      <p className="sr-only" aria-live="polite">
        {abierto ? `${eq.nombre}: ${eq.servicios.length === 1 ? "1 servicio" : `${eq.servicios.length} servicios`}. ${serv.nombre}.` : ""}
      </p>
    </section>
  );
}
