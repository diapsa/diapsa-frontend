import type { P3 } from "../refaccion/impulsor";
import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA, vista, type Ojo } from "../balanceo/solidos";
import { parado } from "../termicas/trazos";
import { Anillo } from "./camara";
import { Cil, type Piel } from "./solidos";

/**
 * La válvula de descarga del caso de las dos bombas, en dibujo, con la palanca
 * casi atravesada.
 */

const O: Ojo = { giro: 20, elevacion: 13, escala: 118, cx: 125, cy: 105 };
const ALTO = 0.24;
/** Cuánto está girada la palanca, en grados: 0 es abierta y 90 cerrada. */
const GIRO = 68;

function Palanca() {
  const g = (GIRO * Math.PI) / 180;
  const [s, c] = [Math.sin(g), Math.cos(g)];
  const l = vista(O);
  const en = (x: number, u: number, v: number): P3 => [x, v * c - u * s, v * s + u * c];
  const [x0, x1, a, largo] = [-0.36, -0.29, 0.062, 0.82];
  const cara = (x: number) => [en(x, -a, -0.13), en(x, a, -0.13), en(x, a, largo), en(x, -a, largo)];
  const lados = [0, 1, 2, 3].map((k) => [cara(x0)[k], cara(x1)[k], cara(x1)[(k + 1) % 4], cara(x0)[(k + 1) % 4]]);
  const mango = [en(x0 - 0.005, -a, 0.36), en(x0 - 0.005, a, 0.36), en(x0 - 0.005, a, largo), en(x0 - 0.005, -a, largo)];
  const vastago = (r: number, x: number) => l.linea(Array.from({ length: 18 }, (_, k) => [x, r * Math.sin((k * Math.PI) / 9), r * Math.cos((k * Math.PI) / 9)] as P3), true);
  return (
    <g stroke={AZUL} strokeWidth="1.3" strokeLinejoin="round">
      <path d={vastago(0.1, -0.2)} fill={tono(HIERRO, 0.4)} />
      {lados.map((lado, i) => <path key={i} d={l.linea(lado, true)} fill={tono(HIERRO, 0.35)} />)}
      <path d={l.linea(cara(x0), true)} fill={tono(HIERRO, 0.95)} />
      <path d={l.linea(mango, true)} fill={NARANJA} />
      <path d={vastago(0.066, x0 - 0.02)} fill={tono(MARINO, 0.5)} />
    </g>
  );
}

/** Su tubo de descarga y la palanca, casi atravesada. */
export default function ValvulaCerrada({ id, titulo, className = "" }: { id: string; titulo: string; className?: string }) {
  const l = parado(O, [0, 0, 0]);
  const p: Piel = { id };
  const tramo = { p, l, T: 0 };
  return (
    <svg viewBox="0 0 250 210" className={`block ${className}`} role="img" aria-label={titulo}>
      <rect width="250" height="210" fill="#e8f1f8" />
      <Cil {...tramo} id="1" t={ACERO} r={0.14} de={-1.4} a={-ALTO - 0.08} cara={false} />
      <Cil {...tramo} id="2" t={ACERO} r={0.25} de={-ALTO - 0.1} a={-ALTO} />
      <Cil {...tramo} id="3" t={MARINO} r={0.21} de={-ALTO} a={ALTO} cara={false} />
      <Cil {...tramo} id="4" t={ACERO} r={0.25} de={ALTO} a={ALTO + 0.1} />
      <Cil {...tramo} id="5" t={ACERO} r={0.14} de={ALTO + 0.1} a={1.4} cara={false} />
      <Palanca />
      <Anillo en={[132, 102]} r={72} cual="este" />
    </svg>
  );
}
