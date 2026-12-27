import type { P3, Tono } from "../refaccion/impulsor";
import { AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Tubo, apuntado, parado, resta, suma, unidad, type Capa } from "./trazos";

/**
 * La cámara térmica fija, siempre naranja: caja, visera, lente y su cable.
 * Es la misma en todos los dibujos, quieta en un poste, en una viga o en
 * movimiento. Forma propia y genérica.
 */

const FRENTE = 0.43;
const NARANJA_CAMARA: Tono = { sombra: [214, 118, 0], claro: [255, 200, 92] };

/** De dónde sale la vista: el lente. */
export const lente = (en: P3, a: P3): P3 => suma(en, unidad(resta(a, en)), FRENTE);

/** Solo el cuerpo de la cámara, en `en` y apuntando a `a`. */
export function CuerpoCamara({ o, id, en, a, t = 1, visera = true }: { o: Ojo; id: string; en: P3; a: P3; t?: number; visera?: boolean }) {
  const dir = resta(a, en);
  const l = apuntado(o, en, dir);
  const c: Capa = { id };
  const k = (v: number) => v * t;
  /* de espaldas a quien mira, el lente va primero; de frente, al último */
  const seVa = dir[0] * Math.cos((o.giro * Math.PI) / 180) - dir[2] * Math.sin((o.giro * Math.PI) / 180) > 0;
  const partes = [
    <g key="caja">
      <Bloque c={c} l={l} t={NARANJA_CAMARA} x={[k(-0.16), k(0.16)]} y={[k(-0.17), k(0.17)]} z={[k(-0.42), k(0.26)]} luz={-0.12} />
      <path d={l.linea([[k(0.16), k(-0.05), k(-0.32)], [k(0.16), k(-0.05), k(0.16)]]) + l.linea([[k(0.16), k(0.02), k(-0.32)], [k(0.16), k(0.02), k(0.16)]])} stroke={AZUL} strokeWidth="1.2" opacity=".45" />
    </g>,
    <Bloque key="bisel" c={c} l={l} t={MARINO} x={[k(-0.18), k(0.18)]} y={[k(-0.19), k(0.19)]} z={[k(0.26), k(0.33)]} />,
    <g key="lente">
      <Tubo c={c} id="n" l={l} t={MARINO} r={k(0.13)} de={k(0.33)} a={k(FRENTE)} cara={0.2} />
      {!seVa && <path d={l.linea(l.circulo(k(0.075), k(FRENTE), 20), true)} fill="#9fd0ea" stroke={AZUL} strokeWidth="1" />}
    </g>,
  ];
  return (
    <>
      {seVa ? partes.reverse() : partes}
      {visera && <Bloque c={c} l={l} t={NARANJA_CAMARA} x={[k(-0.21), k(0.21)]} y={[k(0.2), k(0.235)]} z={[k(-0.46), k(0.45)]} luz={0.02} />}
    </>
  );
}

export type Montaje = { poste: number } | { viga: number };

/** Cámara fija completa: en un poste que baja al piso o colgada de una viga. */
export function CamaraFija({ o, id, en, a, montaje }: { o: Ojo; id: string; en: P3; a: P3; montaje: Montaje }) {
  const c: Capa = { id };
  const l = vista(o);
  const [x, y, z] = en;
  const p = parado(o, [x, 0, z]);
  if ("viga" in montaje) {
    return (
      <>
        <Tubo c={c} id="p" l={p} t={MARINO} r={0.045} de={y + 0.2} a={montaje.viga} cara={false} />
        <CuerpoCamara o={o} id={id} en={en} a={a} />
        <Tubo c={c} id="q" l={p} t={HIERRO} r={0.08} de={y + 0.22} a={y + 0.31} />
      </>
    );
  }
  const piso = montaje.poste;
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[x - 0.2, x + 0.2]} y={[piso, piso + 0.07]} z={[z - 0.2, z + 0.2]} />
      <Tubo c={c} id="p" l={p} t={MARINO} r={0.065} de={piso + 0.07} a={y - 0.27} cara={false} />
      <Tubo c={c} id="q" l={p} t={HIERRO} r={0.09} de={y - 0.29} a={y - 0.16} />
      <CuerpoCamara o={o} id={id} en={en} a={a} />
    </>
  );
}
