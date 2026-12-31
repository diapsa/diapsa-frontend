"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../acomoda";
import borrosas from "./borrosas.json";
import css from "./formacion.module.css";
import SinJs from "./SinJs";
import T from "./textos.json";

type FotoId = keyof typeof T.fotos;
const FOTOS = Object.entries(T.fotos).map(([id, f]) => ({ id: id as FotoId, ...f }));
const TOTAL = FOTOS.length;
/** Qué parte de la foto se asoma mientras está cerrada, en porcentaje de su ancho. */
const CENTRO: Record<FotoId, number> = { pantalla: 66, banco: 40, maleta: 88, sensor: 64, camara: 49, oido: 76, juntos: 37, mesa: 17 };
const vuelta = (n: number) => (n + TOTAL) % TOTAL;
const nombra = (n: number) => T.lector.replace("{n}", String(n + 1)).replace("{total}", String(TOTAL)).replace("{titulo}", FOTOS[n].titulo);

/**
 * Ocho fotos en tres momentos: en el aula, junto a la máquina y en la mesa. En
 * computadora están todas a la vista y la que se toca se abre; en pantallas
 * chicas se tocan sus números y solo se piden la abierta y, ya en reposo, sus
 * vecinas.
 */
export default function Formacion() {
  const [abierta, setAbierta] = useState(() => FOTOS.findIndex((f) => f.id === T.abre));
  const [vistas, setVistas] = useState<number[]>([]);
  const [reposo, setReposo] = useState(false);
  const pieza = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let espera = 0;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        espera = window.setTimeout(() => setReposo(true), 900);
      },
      { rootMargin: "200px" },
    );
    if (pieza.current) mira.observe(pieza.current);
    return () => {
      mira.disconnect();
      clearTimeout(espera);
    };
  }, []);

  const abre = (n: number) => {
    setVistas((antes) => [...new Set([...antes, abierta, n])]);
    setAbierta(n);
    acomoda(pieza.current);
  };
  const flechas = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const n = vuelta(abierta + paso);
    abre(n);
    pieza.current?.querySelectorAll<HTMLButtonElement>("[data-foto]")[n]?.focus({ preventScroll: true });
  };
  const pide = (n: number) => n === abierta || vistas.includes(n) || (reposo && [vuelta(abierta - 1), vuelta(abierta + 1)].includes(n));

  return (
    <section id="formacion" aria-labelledby="st-formacion" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <Titulo id="st-formacion" titulo={T.titulo} resalte={T.resalte} />
          <p className="st-js mt-2 text-lg leading-snug lg:mt-0 lg:pb-1.5 lg:text-xl lg:leading-tight">{T.texto}</p>
        </div>
        <div ref={pieza} data-despeja className={`${css.pieza} st-js`}>
          <div role="group" aria-label={T.grupoLector} onKeyDown={flechas} className={css.tira}>
            {T.grupos.map((g) => {
              const suyas = g.fotos.map((id) => FOTOS.findIndex((f) => f.id === id));
              const aqui = suyas.includes(abierta);
              return (
                <div key={g.nombre} className={css.grupo} data-aqui={aqui || undefined} style={{ "--suyas": suyas.length, "--abre": aqui ? 1 : 0 } as CSSProperties}>
                  <p className={css.nombre}>
                    <span>{g.nombre}</span>
                  </p>
                  <div className={css.fotos}>
                    {suyas.map((n) => {
                      const f = FOTOS[n];
                      return (
                        <button key={f.id} type="button" data-foto aria-pressed={n === abierta} aria-label={nombra(n)} onClick={() => abre(n)} className={css.foto}>
                          <Image
                            src={`/images/diapsa-start/formacion/${f.id}.webp`}
                            alt=""
                            width={1200}
                            height={938}
                            sizes="(min-width: 80rem) 34rem, (min-width: 64rem) 29rem, 100vw"
                            placeholder="blur"
                            blurDataURL={borrosas[f.id]}
                            data-pide={pide(n) || undefined}
                            style={{ "--centro": CENTRO[f.id] } as CSSProperties}
                            className={css.imagen}
                          />
                          <span className={css.numero}>{n + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div data-ventana className={css.pie}>
            {/* las ocho frases ocupan el mismo lugar: la más larga aparta el alto */}
            <div className={css.frases}>
              {FOTOS.map((f, n) => (
                <p key={f.id} aria-hidden={n !== abierta} className={n === abierta ? css.entra : "invisible"}>
                  <strong>{f.titulo} </strong>
                  {f.texto}
                </p>
              ))}
            </div>
            <div className={css.flechas}>
              {[-1, 1].map((paso) => (
                <button key={paso} type="button" aria-label={paso < 0 ? T.anterior : T.siguiente} onClick={() => abre(vuelta(abierta + paso))}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className={paso < 0 ? "-scale-x-100" : undefined}>
                    <path d="M4 12h15M12.5 5.5L19 12l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">
            {vistas.length ? `${nombra(abierta)} ${FOTOS[abierta].texto} ${FOTOS[abierta].alt}` : ""}
          </p>
        </div>
        <noscript>
          <SinJs />
        </noscript>
        <p className={css.cursos}>
          {T.cursos.texto}{" "}
          <Link href={T.cursos.href} prefetch={false}>
            {T.cursos.enlace}
          </Link>
        </p>
      </div>
    </section>
  );
}
