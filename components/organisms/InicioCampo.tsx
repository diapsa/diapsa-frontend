"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import datos from "@/data/inicio-campo.json";

/**
 * InicioCampo
 * "DIAPSA en campo" de la portada (Emiliano, 2026-12-23: "mejora también el
 * apartado del carrusel"). Antes era una sola foto que ocupaba más de una
 * pantalla, sin decir qué se medía ni llevar a ningún lado. Ahora hay una foto
 * por técnica, con las vecinas asomándose, su descripción y el enlace al
 * servicio. Las demás páginas siguen con GaleriaCampo.
 *
 * El avance automático es la propia barra de la pestaña activa: cuando termina
 * de llenarse, pasa a la siguiente. Por eso se detiene sola con el cursor
 * encima, con el foco del teclado dentro, fuera de pantalla o con el botón de
 * pausa, y no corre con movimiento reducido (la barra no se pinta).
 *
 * Las fotos viven en data/inicio-campo.json; `foco` es el punto horizontal que
 * se conserva en celular, donde la foto se recorta a lo alto; `srcVertical`,
 * otro encuadre para celular, y `arriba` sube el letrero cuando lo importante
 * está abajo (el dron en el piso). Con menos de cinco se vería el salto de la
 * que da la vuelta de un extremo al otro.
 */

type Foto = { tecnica: string; src: string; alt: string; texto: string; href: string; enlace: string; foco: string; srcVertical?: string; arriba?: boolean };
const fotos: Foto[] = datos;
const TOTAL = fotos.length;
const SEGUNDOS = 6;

/** Lugares entre una foto y la activa, por el lado más corto. */
const distancia = (i: number, activa: number) => {
  const d = (((i - activa) % TOTAL) + TOTAL) % TOTAL;
  return d > TOTAL / 2 ? d - TOTAL : d;
};

const Flecha = ({ izquierda = false }: { izquierda?: boolean }) => (
  <svg className={`h-5 w-5 ${izquierda ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

export default function InicioCampo() {
  const [activa, setActiva] = useState(0);
  const [encima, setEncima] = useState(false);
  const [detenido, setDetenido] = useState(false);
  const [aLaVista, setALaVista] = useState(false);
  const zona = useRef<HTMLDivElement>(null);
  const pestanas = useRef<HTMLUListElement>(null);
  const inicio = useRef<number | null>(null);
  const deslizo = useRef(false);

  const ir = (i: number) => setActiva(((i % TOTAL) + TOTAL) % TOTAL);

  useEffect(() => {
    const el = zona.current;
    if (!el) return;
    const ver = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.35 });
    ver.observe(el);
    return () => ver.disconnect();
  }, []);

  // En celular las pestañas se recorren solas para que se vea la activa.
  // Se mueve la tira, no la página: scrollIntoView jalaría al visitante.
  useEffect(() => {
    const tira = pestanas.current;
    const boton = tira?.children[activa] as HTMLElement | undefined;
    if (tira && boton) tira.scrollTo({ left: boton.offsetLeft - (tira.clientWidth - boton.clientWidth) / 2, behavior: "smooth" });
  }, [activa]);

  const soltar = (e: PointerEvent) => {
    if (inicio.current === null) return;
    const corrido = e.clientX - inicio.current;
    inicio.current = null;
    deslizo.current = Math.abs(corrido) > 40;
    if (deslizo.current) ir(activa + (corrido < 0 ? 1 : -1));
  };

  const corre = aLaVista && !encima && !detenido;

  return (
    <section className="w-full overflow-hidden bg-gray-50 py-12 lg:py-16" aria-labelledby="inicio-campo">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-6">
        <div>
          <h2 id="inicio-campo" className="text-3xl font-extrabold leading-tight text-primary lg:text-4xl">
            DIAPSA <span className="text-secondary">en campo</span>
          </h2>
          <p className="mt-2 max-w-2xl text-lg text-tertiary">Así se mide en planta. Sin fotos de banco de imágenes.</p>
        </div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          {[-1, 1].map((paso) => (
            <button
              key={paso}
              type="button"
              onClick={() => ir(activa + paso)}
              aria-label={paso < 0 ? "Foto anterior" : "Foto siguiente"}
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary text-primary transition-colors hover:bg-primary hover:text-white"
            >
              <Flecha izquierda={paso < 0} />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={zona}
        role="group"
        aria-roledescription="carrusel"
        aria-label="Fotografías de DIAPSA en campo"
        onPointerEnter={(e) => e.pointerType === "mouse" && setEncima(true)}
        onPointerLeave={() => setEncima(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setEncima(true)}
        onBlur={() => setEncima(false)}
      >
        <div
          className="relative mx-auto mt-8 aspect-[4/5] w-[84vw] max-w-[23rem] touch-pan-y select-none sm:aspect-[16/10] sm:w-[74vw] sm:max-w-[47rem]"
          onPointerDown={(e) => {
            inicio.current = e.clientX;
            deslizo.current = false;
          }}
          onPointerUp={soltar}
          onPointerLeave={soltar}
          onPointerCancel={() => {
            inicio.current = null;
          }}
          // Al deslizar no se abre el enlace ni se elige la foto de al lado.
          onClickCapture={(e) => {
            if (!deslizo.current) return;
            e.preventDefault();
            e.stopPropagation();
            deslizo.current = false;
          }}
        >
          {fotos.map((f, i) => {
            const d = distancia(i, activa);
            const es = d === 0;
            return (
              <figure
                key={f.tecnica}
                aria-hidden={!es}
                onClick={es ? undefined : () => ir(i)}
                className={`absolute inset-0 overflow-hidden rounded-lg bg-primary transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none ${
                  es ? "z-20 shadow-2xl" : Math.abs(d) === 1 ? "z-10 cursor-pointer" : "pointer-events-none"
                }`}
                style={{
                  transform: `translateX(${d * 96}%) scale(${es ? 1 : 0.86})`,
                  opacity: es ? 1 : Math.abs(d) === 1 ? 0.45 : 0,
                }}
              >
                <Image
                  src={f.src}
                  alt={f.alt}
                  fill
                  draggable={false}
                  className={`object-cover ${f.srcVertical ? "max-sm:hidden" : ""}`}
                  style={{ objectPosition: `${f.foco} 50%` }}
                  sizes="(max-width: 640px) 92vw, 752px"
                />
                {f.srcVertical && <Image src={f.srcVertical} alt={f.alt} fill draggable={false} className="object-cover sm:hidden" sizes="92vw" />}
                <figcaption
                  className={`absolute inset-x-0 from-[#001526] via-[#001526]/80 to-transparent px-5 text-white transition-opacity duration-500 sm:px-7 ${
                    f.arriba ? "top-0 bg-gradient-to-b pb-20 pt-5 sm:bottom-0 sm:bg-gradient-to-br sm:from-10% sm:via-[28%] sm:to-[58%] sm:pt-6" : "bottom-0 bg-gradient-to-t pb-5 pt-20 sm:pb-6"
                  } ${
                    es ? "opacity-100 delay-200" : "opacity-0"
                  }`}
                >
                  <span className="text-2xl font-extrabold sm:text-3xl">{f.tecnica}</span>
                  <span className={`mt-1 block max-w-xl text-base leading-snug text-white/90 sm:text-lg ${f.arriba ? "sm:max-w-[26rem]" : ""}`}>{f.texto}</span>
                  <Link
                    href={f.href}
                    prefetch={false}
                    draggable={false}
                    tabIndex={es ? undefined : -1}
                    className="mt-3 inline-flex min-h-8 items-center gap-1.5 font-bold text-secondary transition-colors hover:text-white"
                  >
                    {f.enlace}
                    <Flecha />
                  </Link>
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Las técnicas: dicen qué hay en el carrusel y llevan directo a cada una */}
        <div className="mx-auto mt-6 flex max-w-5xl items-center gap-3 px-6">
          <ul ref={pestanas} className="relative flex flex-1 gap-x-1 overflow-x-auto [scrollbar-width:none] lg:justify-center">
            {fotos.map((f, i) => (
              <li key={f.tecnica} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={i === activa}
                  onClick={() => ir(i)}
                  className={`relative min-h-11 whitespace-nowrap px-3 text-base font-bold transition-colors ${
                    i === activa ? "text-primary" : "text-tertiary hover:text-primary"
                  }`}
                >
                  {f.tecnica}
                  <span className={`absolute inset-x-3 bottom-0 h-[3px] overflow-hidden rounded-full ${i === activa ? "bg-secondary/30 motion-reduce:bg-secondary" : ""}`}>
                    {i === activa && (
                      <span
                        className="block h-full origin-left bg-secondary motion-reduce:hidden"
                        style={{ animation: `crecerX ${SEGUNDOS}s linear both`, animationPlayState: corre ? "running" : "paused" }}
                        onAnimationEnd={() => ir(activa + 1)}
                      />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setDetenido((v) => !v)}
            aria-label={detenido ? "Reanudar el carrusel" : "Pausar el carrusel"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary hover:text-white motion-reduce:hidden"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {detenido ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
