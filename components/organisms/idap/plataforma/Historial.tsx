import { useState, type CSSProperties } from "react";
import { ESTADOS, type Estado } from "../datos";
import { Signo } from "../signos";
import { FECHAS, P, type Componente } from "./datos";
import { Aparta, Cabeza, flechas, Interruptor, junta } from "./Piezas";
import css from "./plataforma.module.css";

const T = P.historial;
const COMPONENTES: Componente[] = ["bomba", "motor"];
const FONDO: Record<Estado, string> = { bueno: "bg-[#dcf0e2]", observacion: "bg-[#fcdfae]", precaucion: "bg-[#fff19a]", alarma: "bg-[#f9c9cd]" };

const Llave = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 lg:h-9 lg:w-9" aria-hidden="true">
    <path
      d="M20.6 6.2l-3.5 3.5-2.8-.8-.8-2.8L17 2.6a6 6 0 0 0-7.7 7.6L2.9 16.6a2.9 2.9 0 0 0 0 4.1l.5.5a2.9 2.9 0 0 0 4.1 0l6.4-6.4a6 6 0 0 0 6.7-8.6z"
      fill="currentColor"
    />
  </svg>
);

/** Siete inspecciones y dos reparaciones en orden de fecha. Cada columna abre lo que se encontró, lo que se hizo y lo que sigue. */
export default function Historial({ anuncia }: { anuncia: (t: string) => void }) {
  const [componente, setComponente] = useState<Componente>("bomba");
  const [abierta, setAbierta] = useState<Record<Componente, number>>({ bomba: 6, motor: 5 });
  const i = abierta[componente];
  const detalles = [...FECHAS.map((f) => f.detalle), T.motor_detalle];
  const detalle = componente === "motor" ? detalles.length - 1 : i;

  const dice = (c: Componente, n: number) => {
    const d = c === "motor" ? T.motor_detalle : FECHAS[n].detalle;
    anuncia(`${FECHAS[n].fecha}. ${T.rotulos.map((r, k) => `${r}: ${d[k]}`).join(" ")}`);
  };
  const abre = (n: number) => {
    setAbierta(FECHAS[n].estado ? { bomba: n, motor: n } : { ...abierta, bomba: n });
    dice(componente, n);
  };

  return (
    <>
      <Cabeza frases={[T]} abierta={0} titulo={T.titulo}>
        <Interruptor
          aria={T.aria_componente}
          opciones={COMPONENTES.map((c) => T.componentes[c])}
          abierta={COMPONENTES.indexOf(componente)}
          alTocar={(n) => {
            setComponente(COMPONENTES[n]);
            dice(COMPONENTES[n], abierta[COMPONENTES[n]]);
          }}
        />
      </Cabeza>
      <div role="group" aria-label={T.aria_fechas} onKeyDown={flechas} className={css.matriz}>
        <div aria-hidden="true" className={css.rotulos}>
          {T.renglones.map(([que, unidad]) => (
            <p key={que} className={css.rotulo}>
              <span className="font-bold">{que}</span>
              <span className="lg:text-base">{unidad}</span>
            </p>
          ))}
        </div>
        {FECHAS.map((f, n) => {
          const lecturas = f.lecturas[componente];
          const [dia, mes] = f.fecha.split(" ");
          const fecha = (
            <span className="flex items-center justify-center gap-x-1 self-center text-base font-bold leading-[1.05] max-lg:flex-col lg:text-lg lg:leading-none">
              <span>{dia}</span> <span className="max-lg:text-sm max-lg:leading-[1.05]">{mes}</span>
            </span>
          );
          const lugar = { "--c": n + 1 } as CSSProperties;
          if (!lecturas && componente === "motor") return <div key={f.fecha} aria-hidden="true" style={lugar} className={`${css.columna} ${css.vacia}`} />;
          return (
            <button
              key={f.fecha}
              type="button"
              aria-pressed={n === i}
              aria-label={`${f.fecha}. ${f.estado ? `${T.inspeccion}, ${ESTADOS[f.estado[componente]]}` : T.reparacion}`}
              onClick={() => abre(n)}
              style={lugar}
              className={`${css.columna} ${lecturas ? "" : css.reparacion} ${n === i ? css.abierta : ""}`}
            >
              {fecha}
              {lecturas ? (
                lecturas.map(([valor, estado], k) => (
                  <span key={k} className={`${css.celda} ${FONDO[estado]}`}>
                    <span className="text-base font-extrabold leading-none tracking-tight lg:text-[1.625rem] lg:leading-none">{k ? valor : valor.toFixed(1)}</span>
                    <Signo de={estado} className="h-4 w-4 lg:h-5 lg:w-5" />
                  </span>
                ))
              ) : (
                <span className={css.arreglo}>
                  <Llave />
                  <span className={css.dicho}>{T.reparacion}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <dl className={css.detalle}>
        {T.rotulos.map((r, k) => (
          <div key={r} className="max-lg:grid max-lg:grid-cols-[6.25rem_minmax(0,1fr)] max-lg:items-baseline">
            <dt className="text-[.9375rem] font-bold leading-snug text-secondary-dark lg:text-lg lg:leading-snug">{r}</dt>
            <dd>
              <Aparta abierta={detalle} opciones={detalles.map((d, n) => <p key={n} className="text-pretty text-base font-bold leading-tight lg:text-xl lg:leading-tight">{junta(d[k])}</p>)} />
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
