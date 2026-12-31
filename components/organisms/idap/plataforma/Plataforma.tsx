"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../acomoda";
import idap from "../idap.module.css";
import Comparar from "./Comparar";
import { P, type CapituloId } from "./datos";
import Historial from "./Historial";
import { flechas } from "./Piezas";
import css from "./plataforma.module.css";
import Rutas, { type Vista } from "./Rutas";
import Salud from "./Salud";
import Tambien from "./Tambien";

const CAPITULOS = P.capitulos as { id: CapituloId; nombre: string; dato: string }[];
/** El programa abre en agosto, el mes donde algo se quedó sin medir. */
const AGOSTO = 2;

/** La ventana de IDAP con sus cuatro apartados: lo que se midió, lo que toca, qué se repite y contra qué se compara. */
export default function Plataforma({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState<CapituloId>("historial");
  const [vista, setVista] = useState<Vista>("toca");
  const [mes, setMes] = useState(AGOSTO);
  const [fecha, setFecha] = useState(0);
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);

  const anuncia = (t: string) => {
    setAnuncio(t);
    acomoda(pieza.current);
  };
  const barra: Record<CapituloId, string> = {
    historial: P.historial.barra,
    rutas: P.rutas[vista].barra,
    salud: P.salud.barra,
    comparar: P.comparar.fechas[fecha].barra,
  };
  const pantallas: Record<CapituloId, ReactNode> = {
    historial: <Historial anuncia={anuncia} />,
    rutas: <Rutas vista={vista} mes={mes} alVista={setVista} alMes={setMes} anuncia={anuncia} />,
    salud: <Salud anuncia={anuncia} />,
    comparar: <Comparar fecha={fecha} alFecha={setFecha} anuncia={anuncia} />,
  };

  return (
    <section id={P.id} aria-labelledby="id-por-dentro" className="w-full scroll-mt-16 bg-primary py-9 text-white lg:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1.5 [&_h2>span]:inline-block">
          <Titulo id="id-por-dentro" titulo={P.titulo} resalte={P.resalte} claro />
          <p className="text-pretty text-lg font-semibold leading-snug lg:text-xl">{P.texto}</p>
        </div>
        <div ref={pieza} data-despeja className="id-js mt-4 scroll-mt-18 max-sm:-mx-5 lg:mt-6 lg:scroll-mt-24">
          <div data-ventana className="scroll-mb-2 bg-white lg:scroll-mt-24 text-primary shadow-[0_24px_50px_-20px_rgba(0,8,16,.85)]">
            <div className="flex items-center justify-between gap-4 bg-[#0d1a38] px-3 py-2 text-white sm:px-7 sm:py-2.5">
              <Image src="/images/idap/idap-bco.png" alt="IDAP" width={84} height={25} className="h-5.5 w-auto sm:h-6" />
              <p className="text-base font-semibold leading-none">{barra[abierto]}</p>
            </div>
            <div role="tablist" aria-label={P.aria_capitulos} onKeyDown={flechas} className={css.menu}>
              {CAPITULOS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={`pd-tab-${c.id}`}
                  aria-controls={`pd-${c.id}`}
                  aria-selected={c.id === abierto}
                  tabIndex={c.id === abierto ? 0 : -1}
                  onClick={() => {
                    setAbierto(c.id);
                    acomoda(pieza.current);
                  }}
                  className={css.capitulo}
                >
                  <span className="block text-[1.0625rem] font-extrabold leading-tight tracking-tight sm:text-lg sm:leading-tight lg:text-xl lg:leading-tight xl:text-2xl xl:leading-tight">{c.nombre}</span>
                  <span className="block text-sm leading-tight sm:text-base sm:leading-tight">{c.dato}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)]">
              {/* el apartado más alto aparta el lugar: la ventana mide lo mismo en los cuatro */}
              {CAPITULOS.map((c) => (
                <div
                  key={c.id}
                  role="tabpanel"
                  id={`pd-${c.id}`}
                  aria-labelledby={`pd-tab-${c.id}`}
                  className={`col-start-1 row-start-1 min-w-0 px-3 pb-3 pt-3 sm:px-7 sm:pb-6 sm:pt-6 ${c.id === abierto ? idap.entra : "invisible"}`}
                >
                  {pantallas[c.id]}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 max-sm:px-5 sm:mt-4">
            <p className="text-sm leading-tight text-white/90">{P.rotulo}</p>
            <a href={P.boton.href} className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-center text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-sm:w-full max-[22.4rem]:px-3 lg:text-lg">
              {P.boton.texto}
            </a>
          </div>
        </div>
        <p role="status" className="sr-only">
          {anuncio}
        </p>
        <noscript>{children}</noscript>
        <Tambien />
      </div>
    </section>
  );
}
