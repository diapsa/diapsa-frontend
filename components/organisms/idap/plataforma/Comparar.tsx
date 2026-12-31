import type { CSSProperties } from "react";
import type { Estado } from "../datos";
import { Sello, Signo } from "../signos";
import { estadoDe, LIMITES, P, PUNTOS, TOPE } from "./datos";
import { Cabeza, Interruptor } from "./Piezas";
import css from "./plataforma.module.css";

const T = P.comparar;
const COLOR: Record<Estado, string> = { bueno: "bg-[#15803d]", observacion: "bg-[#f7a823]", precaucion: "bg-[#ffd60a]", alarma: "bg-[#c81e2b]" };
const en = (v: number) => `${(v / TOPE) * 100}%`;

/** El tren de motor, cople y bomba visto desde arriba: es el eje de la gráfica y cada parte cae en su renglón. */
const Tren = () => (
  <svg viewBox="0 0 260 288" preserveAspectRatio="none" className={css.tren} aria-hidden="true">
    <g fill="#d3e2ec" stroke="#5b86a0" strokeWidth="2">
      <rect x="112" y="116" width="36" height="40" />
      <rect x="6" y="6" width="248" height="118" rx="10" />
      <rect x="88" y="128" width="84" height="9" />
      <rect x="88" y="139" width="84" height="9" />
      <rect x="24" y="152" width="212" height="70" rx="6" />
      <rect x="3" y="220" width="254" height="64" rx="30" />
    </g>
    <path d="M14 14v102M21 14v102M28 14v102M232 14v102M239 14v102M246 14v102" stroke="#8fb0c4" strokeWidth="2" />
  </svg>
);

/** Las dos bombas punto por punto, con la misma escala hacia cada lado. */
export default function Comparar({ fecha, alFecha, anuncia }: { fecha: number; alFecha: (n: number) => void; anuncia: (t: string) => void }) {
  const puntos = PUNTOS[fecha];
  const estados = [0, 1].map((b) => estadoDe(Math.max(...puntos.map((p) => p[b]))));

  return (
    <>
      <Cabeza frases={T.fechas} abierta={fecha} titulo={T.titulo} sobra>
        <Interruptor
          aria={T.aria_fecha}
          opciones={T.fechas.map((f) => f.fecha)}
          abierta={fecha}
          alTocar={(n) => {
            alFecha(n);
            anuncia(`${T.fechas[n].grande} ${T.fechas[n].texto}`);
          }}
        />
      </Cabeza>
      <div className="flex items-center justify-between gap-2 border-b-2 border-primary pb-2">
        {T.bombas.map((b, k) => (
          <p key={b} className={`flex items-center gap-1.5 whitespace-nowrap text-lg font-extrabold leading-none sm:gap-3 sm:text-2xl sm:leading-none ${k ? "flex-row-reverse" : ""}`}>
            {b}
            <Sello de={estados[k]} className="max-sm:px-1.5 max-[24rem]:hidden" />
            <Signo de={estados[k]} className="h-6 w-6 min-[24rem]:hidden" />
          </p>
        ))}
      </div>
      <div className={css.mariposa}>
        <Tren />
        {LIMITES.map(([v], k) =>
          [0, 1].map((lado) => (
            <span key={`${v}${lado}`} aria-hidden="true" className={`${css.limite} ${lado ? css.der : css.izq} ${k ? css.dealarma : ""}`} style={{ "--v": v / TOPE } as CSSProperties}>
              <span className="max-xl:hidden">
                {T.limites[k]} {v}
              </span>
            </span>
          )),
        )}
        <ol className={css.renglones}>
          {puntos.map((par, k) => (
            <li key={T.puntos[k]} className={css.renglon}>
              <p className={css.punto}>
                <span aria-hidden="true" className={css.bola}>
                  {k + 1}
                </span>
                {T.puntos[k]}
              </p>
              {par.map((v, b) => {
                const e = estadoDe(v);
                return (
                  <div key={b} className={`${css.ala} ${b ? css.derecha : css.izquierda}`}>
                    <span aria-hidden="true" className={`${css.barra} ${COLOR[e]}`} style={{ width: en(v) }} />
                    <span className={`${css.valor} ${e === "alarma" ? "text-[#b3131f]" : ""}`}>
                      <span className="sr-only">{T.bombas[b]}: </span>
                      {v.toFixed(1)}
                      {e === "alarma" && <Signo de={e} className="h-8 w-8 max-lg:hidden" />}
                    </span>
                  </div>
                );
              })}
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-2.5 flex flex-wrap justify-between gap-x-8 gap-y-1.5 border-t border-primary/20 pt-2.5 text-base leading-snug">
        <p className="font-bold">{T.unidad}</p>
        <ul className="flex gap-x-5 xl:hidden">
          {LIMITES.map(([v], k) => (
            <li key={v} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`${css.trazo} ${k ? css.dealarma : ""}`} />
              {T.limites[k]} {v}
            </li>
          ))}
        </ul>
        <p>{T.pie}</p>
      </div>
    </>
  );
}
