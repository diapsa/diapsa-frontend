import Image from "next/image";
import type { CSSProperties } from "react";
import { ESTADOS, type Estado } from "../datos";
import { Sello, Signo } from "../signos";
import css from "./apertura.module.css";
import { CUENTA, deHoy, EQUIPOS, junta, T, type Equipo } from "./equipos";

const FONDO: Record<Estado, string> = { alarma: css.alarma, precaucion: css.precaucion, observacion: css.observacion, bueno: css.bueno };

/** Todas las opciones apiladas e invisibles apartan el lugar: nada brinca al cambiar de equipo. */
const Aparta = ({ de }: { de: (e: Equipo) => string }) =>
  EQUIPOS.map((e) => (
    <span key={e.id} aria-hidden="true" className="invisible col-start-1 row-start-1">
      {de(e)}
    </span>
  ));

/** La pantalla de IDAP con el equipo elegido: su estado, sus cinco meses y qué sigue. */
export default function Ficha({ equipo: e, entra }: { equipo: Equipo; entra: boolean }) {
  const aparece = `col-start-1 row-start-1 ${entra ? css.entra : ""}`;
  return (
    <div role="group" aria-label={T.ventana} data-despeja data-ventana className={css.ventana}>
      <div className={css.barra}>
        <Image src="/images/idap/idap-bco.png" alt="IDAP" width={84} height={25} className="h-5.5 w-auto lg:h-6" />
        <span>{T.fecha}</span>
      </div>
      <ul className={css.cuenta}>
        {CUENTA.map(([estado, n]) => (
          <li key={estado}>
            <Signo de={estado} className="h-5 w-5" />
            <b>{n}</b> {ESTADOS[estado]}
          </li>
        ))}
      </ul>
      <div className={css.nombre}>
        <p className="grid min-w-0 flex-1 items-center">
          <Aparta de={(q) => junta(q.nombre)} />
          <span key={e.id} className={aparece}>
            {junta(e.nombre)}
          </span>
        </p>
        <Sello key={e.id} de={deHoy(e)[1]} className={`${css.sello} ${entra ? css.entra : ""}`} />
      </div>
      <p className={css.mide}>
        <span>{e.mide}</span>
        <span>
          {T.criticidad} {e.criticidad}
        </span>
      </p>
      <ol className={css.barras}>
        {e.lecturas.map(([valor, estado], i) => (
          <li key={T.meses[i]}>
            <span className={css.mes}>{T.meses[i]}</span>
            <span className={`${css.columna} ${FONDO[estado]}`} style={{ "--h": valor / e.tope } as CSSProperties}>
              <Signo de={estado} className="h-6 w-6" />
              <span className="sr-only">{ESTADOS[estado]}</span>
            </span>
            <b>{valor.toFixed(e.decimales)}</b>
          </li>
        ))}
      </ol>
      <div className={css.sigue}>
        <p>{T.sigue}</p>
        <p className="grid text-balance">
          <Aparta de={(q) => junta(q.sigue)} />
          <span key={e.id} className={aparece}>
            {junta(e.sigue)}
          </span>
        </p>
      </div>
    </div>
  );
}
