import type { CSSProperties } from "react";
import { NBSP } from "../../ultrasonido/textos";
import { ESTADOS } from "../datos";
import { Signo } from "../signos";
import { llena, P, PROGRAMA, total, ZONAS } from "./datos";
import { Aparta, Cabeza, flechas, Interruptor, junta } from "./Piezas";
import css from "./plataforma.module.css";

const T = P.rutas;
export type Vista = "toca" | "pendiente";
const VISTAS: Vista[] = ["toca", "pendiente"];

const Palomita = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M4.5 12.8l5 5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Falta = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 3.5v10.5M12 20v.1" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
  </svg>
);
const Mas = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

/** Lo que toca cada mes: las seis zonas son las paradas de una misma línea, en el orden de la lista. */
function Toca({ mes, alMes }: { mes: number; alMes: (n: number) => void }) {
  const m = PROGRAMA[mes];
  return (
    <>
      <div role="group" aria-label={T.toca.aria_meses} onKeyDown={flechas} className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {T.toca.meses.map((x, n) => {
          const t = total(PROGRAMA[n]);
          const abierto = n === mes;
          return (
            <button
              key={x.mes}
              type="button"
              aria-pressed={abierto}
              onClick={() => alMes(n)}
              className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xs border-2 text-base font-bold leading-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark sm:min-h-14 sm:text-lg sm:leading-none ${abierto ? "border-primary bg-primary text-white" : `bg-white hover:bg-[#dfe9f0] ${t.faltan ? "border-dashed border-secondary-dark" : "border-primary/40"}`}`}
            >
              {x.mes}
              <span className="mt-1 text-base font-medium leading-none max-md:hidden">{PROGRAMA[n].futuro ? t.tocan : llena(T.toca.cuenta, { a: t.tocan - t.faltan, b: t.tocan })}</span>
            </button>
          );
        })}
      </div>
      <ol className={css.linea}>
        {ZONAS.map((z, k) => {
          const tocan = m.tocan[k];
          const faltan = m.faltan?.[k] ?? [];
          const ademas = m.ademas?.[k] ?? [];
          const cuenta = m.futuro ? tocan : llena(T.toca.cuenta, { a: tocan - faltan.length, b: tocan });
          const que = m.futuro ? css.pormedir : faltan.length ? css.incompleta : css.completa;
          return (
            <li key={z.zona} className={css.parada}>
              <span className={`${css.circulo} ${que}`}>
                {!m.futuro && (faltan.length ? <Falta className="h-5 w-5 lg:h-8 lg:w-8" /> : <Palomita className="h-5 w-5 lg:h-8 lg:w-8" />)}
                <span className={`whitespace-nowrap font-extrabold leading-none max-lg:hidden ${m.futuro ? "text-[2.75rem] tracking-tight" : "text-xl xl:text-2xl"}`}>{cuenta}</span>
              </span>
              <span className="min-w-0 max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-2 lg:mt-2.5 lg:block">
                <span className="block text-base font-bold leading-tight lg:text-lg lg:leading-tight">{z.zona}</span>
                {(faltan.length > 0 || ademas.length > 0) && (
                  <span className={css.cuelga}>
                    <span className={`inline-flex items-center gap-1.5 rounded-xs px-1.5 py-1 text-sm font-bold leading-none lg:px-2 lg:text-base lg:leading-none ${faltan.length ? "border-2 border-dashed border-secondary-dark text-[#8a4500]" : "bg-[#0f5f9c] text-white"}`}>
                      {faltan.length ? <Falta className="h-3.5 w-3.5" /> : <Mas className="h-3.5 w-3.5" />}
                      {faltan.length ? llena(T.toca.faltan, { n: faltan.length }) : llena(T.toca.mas, { n: ademas.length })}
                    </span>
                    <span className="mt-1.5 block text-base leading-snug max-lg:hidden">
                      {[...faltan, ...ademas].map((e) => (
                        <span key={e} className="block">
                          {NBSP(e)}
                        </span>
                      ))}
                    </span>
                  </span>
                )}
              </span>
              <span aria-hidden="true" className="whitespace-nowrap text-right text-lg font-extrabold leading-none lg:hidden">
                {cuenta}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-primary/20 pt-2.5 text-base leading-snug max-sm:text-sm">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {T.toca.leyenda.map((l, n) => (
            <li key={l} className="flex items-center gap-1.5">
              <span className={`${css.muestra} ${[css.completa, css.incompleta, css.ademas, css.pormedir][n]}`}>
                {[<Palomita key="p" className="h-3 w-3" />, <Falta key="f" className="h-3 w-3" />, <Mas key="m" className="h-3 w-3" />, null][n]}
              </span>
              {l}
            </li>
          ))}
        </ul>
        <p className="text-base">{junta(T.toca.pie)}</p>
      </div>
    </>
  );
}

const Flecha = () => (
  <svg viewBox="0 0 20 12" className="h-3 w-5 shrink-0" aria-hidden="true">
    <path d="M1 6h16M12.5 1.5L17.5 6l-5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** La misma línea con los diez hallazgos: con qué estado entró cada uno y cómo quedó. */
function Pendiente() {
  const [entro, quedo] = T.pendiente.encabezados;
  return (
    <>
      <p aria-hidden="true" className="flex items-center gap-2 text-base font-semibold leading-none sm:text-lg sm:leading-none">
        {entro} <Flecha /> {quedo}
      </p>
      <ol className={`${css.linea} ${css.colgados}`}>
        {ZONAS.map((z) => (
          <li key={z.zona} className={css.grupo}>
            <span aria-hidden="true" className={css.nudo}>
              {z.hallazgos.length}
            </span>
            <span className="block text-lg font-bold leading-tight max-sm:sr-only xl:mt-2">{z.zona}</span>
            <ul className="grid gap-0.5 xl:mt-2.5 xl:gap-1.5">
              {z.hallazgos.map((x) => {
                const listo = x.despues === "bueno";
                return (
                  <li key={x.equipo} className={`${css.hallazgo} ${listo ? "bg-[#d3edda]" : "bg-[#eef4f8]"}`}>
                    <span className="flex items-center gap-1.5 xl:min-h-7">
                      <Signo de={x.estado} className="h-6 w-6" />
                      <Flecha />
                      <Signo de={x.despues} className="h-6 w-6" />
                      <span className="sr-only">
                        {ESTADOS[x.estado]}, {ESTADOS[x.despues]}.
                      </span>
                      <span className="ml-0.5 text-sm font-semibold leading-none max-sm:hidden max-xl:w-28">{listo ? T.pendiente.resuelto : T.pendiente.permanece}</span>
                    </span>
                    <span className={`text-base leading-tight ${listo ? "font-extrabold" : "font-semibold"}`}>{NBSP(x.equipo)}</span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}

type Props = { vista: Vista; mes: number; alVista: (v: Vista) => void; alMes: (n: number) => void; anuncia: (t: string) => void };

export default function Rutas({ vista, mes, alVista, alMes, anuncia }: Props) {
  const v = VISTAS.indexOf(vista);
  const frases = [...T.toca.meses, T.pendiente];
  const dice = (n: number) => anuncia(`${frases[n].grande} ${frases[n].texto}`);
  return (
    <div style={{ "--paradas": ZONAS.length } as CSSProperties}>
      <Cabeza
        frases={frases}
        abierta={v ? frases.length - 1 : mes}
        sobra
        titulo={<Aparta abierta={v} opciones={[T.toca.titulo, T.pendiente.titulo]} />}
      >
        <Interruptor
          aria={T.aria_vista}
          opciones={VISTAS.map((x) => T.vistas[x])}
          abierta={v}
          alTocar={(n) => {
            alVista(VISTAS[n]);
            if (n) anuncia(T.pendiente.lector);
            else dice(mes);
          }}
        />
      </Cabeza>
      <Aparta
        abierta={v}
        opciones={[
          <Toca
            key="toca"
            mes={mes}
            alMes={(n) => {
              alMes(n);
              dice(n);
            }}
          />,
          <Pendiente key="pendiente" />,
        ]}
      />
    </div>
  );
}
