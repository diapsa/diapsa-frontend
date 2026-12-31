"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../../start/acomoda";
import Agregar from "../Agregar";
import Etapa from "../Etapa";
import type { Equipo } from "../memoria";
import { Cadena, DibujoFicha, SignoTecnica } from "./Dibujos";
import { EQUIPOS, FOTO, lugar, T, TUBOS, type Datos } from "./datos";
import css from "./estacion.module.css";

const TAMANO = "(min-width: 80rem) 48rem, (min-width: 64rem) 58vw, 100vw";
const punto = (id: Equipo) => {
  const { x, y, r, alto } = lugar(id);
  return { "--x": `${x}%`, "--y": `${y}%`, "--r": `${r}cqw`, "--alto": `${alto}%` } as CSSProperties;
};

const lector = (e: Datos, cortada: boolean) =>
  cortada
    ? T.lector.corte.replace("{medido}", `${e.medido}.`).replace("{grande}", e.grande).replace("{mide}", T.mide).replace("{tecnicas}", e.tecnicas.map((t) => T.tecnicas[t]).join(", ")).replace("{dice}", T.dice).replace("{respuesta}", e.dice)
    : e.fichas.reduce((t, f, n) => t.replace(`{${n + 1}}`, f.toLowerCase()), T.lector.cadena.replace("{nombre}", e.nombre));

/**
 * Los equipos chicos que pueden parar la estación. Se toca uno, caen sus tres
 * fichas y la estación se apaga; al cortar la cadena se ve a quien lo mide y el
 * gas vuelve a correr. Las fotos con la persona se piden al acercarse, en
 * computadora, o al tocar; si una no ha llegado, se queda la estación a color.
 */
export function Estacion({ children }: { children: ReactNode }) {
  const [id, setId] = useState<Equipo>("ventilador");
  const [cortada, setCortada] = useState(false);
  const [vueltas, setVueltas] = useState(0);
  const [pedidas, setPedidas] = useState<Equipo[]>([]);
  const [llegaron, setLlegaron] = useState<Equipo[]>([]);
  const pieza = useRef<HTMLDivElement>(null);
  const equipo = EQUIPOS.find((e) => e.id === id)!;
  const cae = vueltas ? css.cae : "";

  useEffect(() => {
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        if (matchMedia("(min-width: 64rem)").matches) setPedidas(EQUIPOS.map((e) => e.id));
      },
      { rootMargin: "-80px" },
    );
    if (pieza.current) mira.observe(pieza.current);
    return () => mira.disconnect();
  }, []);

  const muestra = (cual: Equipo, corta: boolean) => {
    setId(cual);
    setCortada(corta);
    setVueltas((v) => v + 1);
    setPedidas((p) => (p.includes(cual) ? p : [...p, cual]));
    acomoda(pieza.current);
  };

  /* también se vale tocar el equipo en el dibujo, no solo su botón */
  const tocaDibujo = (v: MouseEvent<HTMLDivElement>) => {
    const caja = v.currentTarget.getBoundingClientRect();
    const x = ((v.clientX - caja.left) / caja.width) * 100;
    const y = ((v.clientY - caja.top) / caja.height) * 100;
    const lejos = ({ id: cual }: Datos) => Math.hypot(x - lugar(cual).x, (y - lugar(cual).y) / 1.6) / lugar(cual).r;
    const cerca = EQUIPOS.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
    if (lejos(cerca) < 1.5) muestra(cerca.id, false);
  };

  return (
    <section id="estacion" aria-labelledby="sd-estacion" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="md:[&_h2>span]:inline-block">
          <Titulo id="sd-estacion" titulo={T.titulo} resalte={T.resalte} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 lg:mt-3 lg:justify-between">
          <p className="sd-js text-lg leading-snug lg:text-xl">{T.texto}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Etapa de="hoy" />
            <p className="text-base leading-snug max-sm:hidden lg:text-lg">{T.midiendo}</p>
          </div>
        </div>

        <div ref={pieza} data-despeja data-cortada={cortada || undefined} className={`${css.pieza} sd-js`}>
          <div className={css.escena}>
            <div role="img" aria-label={(cortada ? T.lector.trabajando : T.lector.apagada).replace("{nombre}", equipo.nombre)} onClick={tocaDibujo} className={css.dibujo} style={punto(id)}>
              <Image src={FOTO()} alt="" fill sizes={TAMANO} className="object-cover" />
              {pedidas.map((p) => (
                <Image
                  key={p}
                  src={FOTO(p)}
                  alt=""
                  fill
                  sizes={TAMANO}
                  loading="eager"
                  fetchPriority="low"
                  onLoad={() => setLlegaron((l) => [...l, p])}
                  className={`object-cover ${css.persona} ${cortada && p === id && llegaron.includes(p) ? css.si : ""}`}
                />
              ))}
              {cortada ? (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={css.gas}>
                  {TUBOS.map((t) => (
                    <polyline key={t} points={t} vectorEffect="non-scaling-stroke" />
                  ))}
                </svg>
              ) : (
                <span key={`noche${vueltas}`} className={`${css.noche} ${cae}`}>
                  <i />
                  <i />
                </span>
              )}
              {!cortada && <span className={css.aro} />}
              {EQUIPOS.map((e, n) => (
                <span key={e.id} data-si={e.id === id || undefined} className={css.numero} style={punto(e.id)}>
                  {n + 1}
                </span>
              ))}
              <span key={`placa${cortada ? "" : vueltas}`} className={`${css.placa} ${cae}`}>
                <svg viewBox="0 0 24 24">{cortada ? <path d="M3 5l7 7-7 7M12 5l7 7-7 7" /> : <path d="M5 5h14v14H5z" fill="currentColor" />}</svg>
                {cortada ? T.trabaja : T.para}
              </span>
            </div>
            <div role="group" aria-label={T.grupo} className={css.botones}>
              {EQUIPOS.map((e, n) => (
                <button key={e.id} type="button" data-equipo={e.id} aria-pressed={e.id === id} aria-label={e.nombre} onClick={() => muestra(e.id, false)} style={punto(e.id)}>
                  <b>{n + 1}</b>
                  <span className="lg:hidden">{e.nombre}</span>
                  <span className="max-lg:hidden">{e.letrero}</span>
                </button>
              ))}
            </div>
            <p className={`${css.rotulo} max-lg:hidden`}>{T.rotulo}</p>
          </div>

          <div className={css.lado}>
            <div data-ventana className={css.cadena}>
              <ol role="list">
                {equipo.fichas.map((f, n) => (
                  <li key={n} aria-hidden={(cortada && n > 0) || undefined}>
                    <div key={`${id}${cortada && !n ? "" : vueltas}`} className={`${css.ficha} ${cortada ? "" : cae}`} style={{ "--n": n } as CSSProperties}>
                      <span className={css.cuadro}>
                        <DibujoFicha de={equipo.dibujos[n]} />
                      </span>
                      <p>{cortada && n === 0 ? equipo.medido : f}</p>
                      {n === 0 && (
                        <svg viewBox="0 0 24 24" aria-hidden="true" className={css.listo}>
                          <circle cx="12" cy="12" r="11" fill="var(--primary)" />
                          <path d="M6.6 12.6l3.6 3.6 7.2-7.8" fill="none" stroke="#fff" strokeWidth="3" />
                        </svg>
                      )}
                    </div>
                    {n === 0 && (
                      <div className={css.corte}>
                        <span className={css.arriba}>
                          <Cadena alto={34} />
                        </span>
                        <span className={css.abajo}>
                          <Cadena alto={34} />
                        </span>
                        <button type="button" onClick={() => muestra(id, !cortada)} className={css.pinza}>
                          <svg viewBox="0 0 32 24" aria-hidden="true">
                            {cortada ? <path d="M9.5 8.5H20a6 6 0 0 1 0 12h-9M13.5 3.5l-5 5 5 5" /> : <path d="M2 5l21 11.5M2 19L23 7.5M26 22a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM26 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />}
                          </svg>
                          {cortada ? T.otra : T.cortar}
                        </button>
                      </div>
                    )}
                    {n === 1 && (
                      <span key={vueltas} className={`${css.union} ${cortada ? "" : cae}`}>
                        <Cadena alto={26} />
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              {/* las cuatro respuestas ocupan el mismo lugar: la más larga aparta el alto */}
              {EQUIPOS.map((e) => {
                const esta = cortada && e.id === id;
                return (
                  <div key={e.id} aria-hidden={!esta} className={`${css.respuesta} ${esta ? css.sale : ""}`}>
                    <p className={css.grande}>{e.grande}</p>
                    <dl>
                      <dt>{T.mide}</dt>
                      <dd className={css.tecnicas}>
                        {e.tecnicas.map((t) => (
                          <span key={t}>
                            <SignoTecnica de={t} />
                            {T.tecnicas[t]}
                          </span>
                        ))}
                      </dd>
                      <dt>{T.dice}</dt>
                      <dd>{e.dice}</dd>
                    </dl>
                  </div>
                );
              })}
            </div>
            <Agregar parte="estacion" equipo={id} className="mt-4" />
          </div>
          <p className={`${css.rotulo} lg:hidden`}>{T.rotulo}</p>
          <p role="status" className="sr-only">
            {vueltas ? lector(equipo, cortada) : ""}
          </p>
        </div>
        <noscript>{children}</noscript>

        <h3 id="sd-fotos" className="mt-8 text-balance text-2xl font-extrabold tracking-tight lg:text-[1.75rem]">{T.banda}</h3>
        {/* en celular, una tira que se desliza; sus fotos se piden hasta que se acerca */}
        <ul tabIndex={0} aria-labelledby="sd-fotos" className="mt-3 grid gap-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:-mx-5 max-sm:auto-cols-[15rem] max-sm:grid-flow-col max-sm:snap-x max-sm:scroll-px-5 max-sm:[contain-intrinsic-height:12.875rem] max-sm:[content-visibility:auto] max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-2 sm:grid-cols-4 lg:gap-4">
          {T.fotos.map((f) => (
            <li key={f.src} className="max-sm:snap-start">
              <figure>
                <div className="relative aspect-[3/2] overflow-hidden rounded-xs bg-[#dfe9f0]">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 80rem) 19rem, (min-width: 40rem) 24vw, 12rem" className="object-cover" />
                </div>
                <figcaption className="mt-1.5 text-pretty text-base font-bold leading-tight">{f.pie}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
