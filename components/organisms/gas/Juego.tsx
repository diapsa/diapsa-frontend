"use client";

import { useEffect, useRef, useState } from "react";
import datos from "@/data/deteccion-gas.json";
import Precaucion from "../acusticos/Precaucion";
import Titulo from "../balanceo/Titulo";
import { VERDE } from "../sensores/sellos";
import { NBSP } from "../ultrasonido/textos";
import { FUGAS, PLANO, type Acomodo, type Fuga, type XY } from "./medidas";
import Tablero from "./Tablero";
import css from "./gas.module.css";

const { juego } = datos;
type Estado = "inicio" | "nada" | Fuga;
const de = (f: Fuga) => juego.fugas[FUGAS.indexOf(f)];

/** Lo que contesta la página, en grande. Todas ocupan el mismo lugar, así que el alto no brinca. */
function Respuesta({ estado }: { estado: Estado }) {
  return (
    <div id="fg-respuesta" className="grid bg-primary text-white">
      {(["inicio", "nada", ...FUGAS] as Estado[]).map((e) => {
        const f = e === "inicio" || e === "nada" ? undefined : de(e);
        const t = f ?? juego[e as "inicio" | "nada"];
        const esta = e === estado;
        return (
          <div key={e} className={`col-start-1 row-start-1 flex flex-col justify-center gap-y-3 px-4 py-3.5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:items-center lg:gap-x-8 lg:px-6 lg:py-4 ${esta ? css.entra : "invisible"}`} aria-hidden={esta ? undefined : true}>
            <div className="flex items-center gap-3.5 lg:gap-5">
              {f && <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xs bg-secondary text-[2.5rem] font-extrabold leading-none tracking-tight text-primary lg:h-20 lg:w-20 lg:text-[4rem] lg:leading-none">{f.orden}</span>}
              <p className={`${f ? "text-[1.5rem]" : "text-[2.25rem] min-[375px]:text-[2.5rem]"} font-extrabold leading-[1.08] tracking-[-.025em] lg:text-[2rem] lg:leading-[1.06] xl:text-[2.4rem] xl:leading-[1.05]`}>
                <span className="block">{t.grande[0]}</span> <span className="block text-secondary">{t.grande[1]}</span>
              </p>
            </div>
            <div className={`${f ? "text-[1.0625rem]" : "text-[1.375rem]"} leading-snug lg:text-lg lg:leading-snug`}>
              <p className="text-pretty">{NBSP(t.texto)}</p>
              {f && (
                <p className="mt-2 border-t border-white/40 pt-2 font-bold">
                  <span className="font-normal">{juego.hacer}: </span>
                  {f.hacer}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Juego
 * La instalación se ve perfecta hasta que la cámara pasa por encima. Quien lee
 * la arrastra, toca un punto, usa las flechas o el botón, y cada fuga le
 * contesta qué pieza es, qué hacer y en qué orden. El orden es por riesgo.
 */
export default function Juego() {
  const [en, setEn] = useState<Record<Acomodo, XY>>({ ancho: PLANO.ancho.inicio, alto: PLANO.alto.inicio });
  const [halladas, setHalladas] = useState<Fuga[]>([]);
  const [estado, setEstado] = useState<Estado>("inicio");
  const [actual, setActual] = useState<Fuga>();
  const [dice, setDice] = useState("");
  const [limpio, setLimpio] = useState(false);
  const sigue = useRef<HTMLAnchorElement>(null);
  const conFoco = useRef(false);
  const completo = halladas.length === FUGAS.length;

  /* al hallar la última, el botón se vuelve liga y conserva el foco */
  useEffect(() => {
    if (completo && conFoco.current) sigue.current?.focus({ preventScroll: true });
  }, [completo]);

  const halla = (f: Fuga) => {
    setHalladas((h) => (h.includes(f) ? h : [...h, f]));
    setEstado(f);
    setActual(f);
    setLimpio(false);
    const n = halladas.includes(f) ? halladas.length : halladas.length + 1;
    const pon: Record<string, string> = { n: String(n), grande: de(f).grande.join(" "), visor: de(f).visor, texto: de(f).texto, hacer: de(f).hacer };
    setDice(juego.lee.replace(/\{(\w+)\}/g, (_, k: string) => pon[k]));
  };
  const lleva = (f: Fuga) => {
    halla(f);
    setEn({ ancho: PLANO.ancho.fugas[f].mira, alto: PLANO.alto.fugas[f].mira });
  };
  const mueve = (a: Acomodo, p: XY) => {
    setEn((v) => ({ ...v, [a]: p }));
    setLimpio(false);
  };
  const vacio = () => {
    setActual(undefined);
    setLimpio(true);
    if (!halladas.length) setEstado("nada");
    setDice(juego.leeNada);
  };
  /** La que falta más cerca hacia la derecha o, si no hay, la primera que falte. */
  const siguiente = () => {
    const x = (f: Fuga) => PLANO.ancho.fugas[f].sale[0];
    const faltan = FUGAS.filter((f) => !halladas.includes(f));
    const aqui = actual ? x(actual) : 0;
    const f = faltan.filter((g) => actual && x(g) > aqui).sort((a, b) => x(a) - x(b))[0] ?? (halladas.length ? faltan[0] : "brida");
    lleva(f);
  };

  const boton = "inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center rounded-xs px-4 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-6";
  return (
    <section id="juego" aria-labelledby="fg-juego" className="w-full scroll-mt-16 bg-white py-8 text-primary lg:pb-9 lg:pt-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="fg-juego" titulo={juego.titulo} resalte={juego.resalte} />
        <div data-despeja className="mt-3 scroll-mt-16 border-2 border-primary max-sm:-mx-5 max-sm:border-x-0 lg:mt-4 lg:scroll-mt-22" id="fg-caja">
          <div className="fg-js">
            <Respuesta estado={estado} />
          </div>
          {(["ancho", "alto"] as const).map((a) => (
            <div key={a} className={a === "ancho" ? "max-lg:hidden" : "lg:hidden"}>
              <Tablero acomodo={a} en={en[a]} halladas={halladas} actual={actual} limpio={limpio} alMover={(p) => mueve(a, p)} alHallar={halla} alLlevar={lleva} alVacio={vacio} />
            </div>
          ))}
          <div className="fg-js flex items-center gap-3 border-t-2 border-primary px-3 py-2 lg:gap-6 lg:px-5">
            {completo ? (
              <a ref={sigue} href="#cerradas" className={`${boton} bg-secondary hover:bg-primary hover:text-white`}>
                {juego.completo}
              </a>
            ) : (
              <button type="button" onClick={siguiente} onFocus={() => (conFoco.current = true)} onBlur={() => (conFoco.current = false)} className={`${boton} bg-primary text-white hover:bg-secondary hover:text-primary`}>
                {juego.siguiente}
              </button>
            )}
            <span className={`flex shrink-0 gap-1.5 ${completo ? "max-sm:hidden" : "max-[359px]:hidden"}`} aria-hidden="true">
              {FUGAS.map((f, i) => (
                <svg key={f} viewBox="0 0 28 28" className="h-6 w-6 lg:h-7 lg:w-7">
                  <circle cx="14" cy="14" r="11.5" fill={i < halladas.length ? VERDE : "#fff"} stroke={i < halladas.length ? VERDE : "#5b7284"} strokeWidth="2.6" strokeDasharray={i < halladas.length ? undefined : "4 3.2"} />
                  {i < halladas.length && <path d="M8.6 14.4L12.4 18.2L19.6 10.4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
                </svg>
              ))}
            </span>
            <p className="text-base font-bold leading-tight lg:text-lg">{juego.cuenta.replace("{n}", String(halladas.length))}</p>
          </div>
          <p role="status" className="sr-only">
            {dice}
          </p>
        </div>
        <noscript>
          <ol className="mt-4 grid gap-5 text-lg leading-snug lg:grid-cols-3">
            {juego.fugas.map((f) => (
              <li key={f.id} className="border-t-2 border-primary pt-3">
                <strong className="block text-xl font-extrabold">
                  {f.orden}. {f.nombre}
                </strong>
                {f.texto} <span className="block font-bold">{f.hacer}</span>
              </li>
            ))}
          </ol>
        </noscript>
        <p data-despeja className="mt-3 flex items-start gap-3.5 bg-[#fff0d3] px-3.5 py-3 text-pretty text-lg leading-snug lg:items-center lg:px-5">
          <Precaucion className="h-9 w-9" />
          <span>
            <strong className="font-extrabold tracking-tight lg:text-xl lg:leading-snug">{juego.limite[0]}</strong> {juego.limite[1]}
          </span>
        </p>
        <p data-despeja className="mt-2.5 text-pretty text-base leading-snug">{juego.rotulo}</p>
      </div>
    </section>
  );
}
