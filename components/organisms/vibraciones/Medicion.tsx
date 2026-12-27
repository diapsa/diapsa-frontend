import type { CSSProperties } from "react";
import type { P3 } from "../refaccion/impulsor";
import { AZUL, vista, type Ojo } from "../balanceo/solidos";
import { Chumacera } from "../sensores/cuerpos";
import { Tubo } from "../termicas/trazos";
import { MARINO } from "../balanceo/solidos";
import { espectroDe } from "./espectros";
import { PUNTOS, Usa, VISTA } from "./maquinas";
import { Acelerometro, NARANJA, conector, r1, sombra } from "./piezas";
import css from "./vibraciones.module.css";

/**
 * Dónde se mide: los cuatro rodamientos de un motor con su ventilador, cada uno
 * en tres direcciones. Arriba, un rodamiento de cerca con el nombre de cada
 * dirección, el acelerómetro sobre metal firme y el analizador que lo lee.
 * Necesita SurtidoMaquinas en la página.
 */

const DIRECCIONES: { nombre: string; dir: P3 }[] = [
  { nombre: "Vertical", dir: [0, 1, 0] },
  { nombre: "Horizontal", dir: [-1, 0, 0] },
  { nombre: "Axial", dir: [0, 0, 1] },
];

const suma = (a: P3, b: P3, k: number): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** Flecha de una punta en una dirección de la máquina. */
function Punta({ o, en, dir, largo, ancho }: { o: Ojo; en: P3; dir: P3; largo: number; ancho: number }) {
  const l = vista(o);
  const [a, b] = [l.xy(en), l.xy(suma(en, dir, largo))];
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const giro = r1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
  const w = ancho / 2;
  const k = ancho * 1.5;
  return <path d={`M0 ${-w}H${r1(n - k)}V${r1(-ancho * 1.35)}L${r1(n)} 0L${r1(n - k)} ${r1(ancho * 1.35)}V${w}H0z`} transform={`translate(${r1(a[0])} ${r1(a[1])}) rotate(${giro})`} fill={NARANJA} stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />;
}

const CERCA: Ojo = { giro: 30, elevacion: 17, escala: 212, cx: 262, cy: 66 };
const [LX, LY, LR] = [262, 52, 112];

/** Analizador portátil genérico, con el espectro en la pantalla. */
function Analizador({ x, y }: { x: number; y: number }) {
  const X = (v: number) => 14 + (v / 12) * 84;
  return (
    <g transform={`translate(${x} ${y}) rotate(5)`}>
      <path d="M8 6H120V160L112 170H8z" fill="#001a2a" />
      <rect width="112" height="164" rx="11" fill="#2b566f" stroke={AZUL} strokeWidth="2.4" />
      <path d="M8 3H104" stroke="#8fb6cd" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="9" y="13" width="94" height="78" rx="4" fill="#fff" stroke={AZUL} strokeWidth="2" />
      <path d={espectroDe("desalineacion").axial.map(([k, v]) => `M${r1(X(k))} 82V${r1(82 - v * 14)}`).join("")} stroke={NARANJA} strokeWidth="6" />
      <path d="M14 83H98" stroke={AZUL} strokeWidth="2.4" />
      {[0, 1, 2].map((f) => [0, 1, 2].map((k) => <rect key={`${f}${k}`} x={16 + k * 29} y={102 + f * 18} width="22" height="11" rx="3" fill={f === 1 && k === 1 ? NARANJA : "#b9d2e2"} />))}
      <rect x="44" y="-10" width="24" height="12" rx="3" fill="#8fb6cd" stroke={AZUL} strokeWidth="2" />
    </g>
  );
}

const CUADRO_MEDICION = "-12 -84 612 560";

/** Con `data-visto="si"` afuera (AlVer), los puntos salen uno tras otro una sola vez. */
export default function Medicion({ titulo }: { titulo?: string }) {
  const o = VISTA;
  const l = vista(o);
  const c = { id: "vbd" };
  const g = vista(CERCA);
  const cima: P3 = [0, 0.27, 0];
  const cable = conector(CERCA, cima, 0.62);
  const [px, py] = l.xy(PUNTOS[2]);
  const n = Math.hypot(px - LX, py - LY);
  const [ux, uy] = [(px - LX) / n, (py - LY) / n];
  const letra = { fontSize: 28, fontWeight: 800, fill: AZUL, stroke: "#fff", strokeWidth: 6, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  return (
    <svg viewBox={CUADRO_MEDICION} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {sombra(o, [0, -1.18, -0.7], 268, 62)}
      <Usa de="base" />
      <Usa de="motor" />
      <Usa de="atras" />
      <Usa de="frente" />

      {PUNTOS.map((p, i) => {
        const [bx, by] = l.xy([-0.86, -1.07, p[2]]);
        return (
          <g key={i} className={css.punto} style={{ "--orden": i } as CSSProperties}>
            {DIRECCIONES.map(({ nombre, dir }) => <Punta key={nombre} o={o} en={p} dir={dir} largo={nombre === "Horizontal" ? 0.62 : 0.46} ancho={7.5} />)}
            <circle cx={r1(l.xy(p)[0])} cy={r1(l.xy(p)[1])} r="6.5" fill="#fff" stroke={AZUL} strokeWidth="2.4" />
            <circle cx={r1(bx)} cy={r1(by)} r="20.5" fill={AZUL} stroke="#fff" strokeWidth="3" />
            <text x={r1(bx)} y={r1(by + 9.8)} textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff">{i + 1}</text>
          </g>
        );
      })}

      {/* el rodamiento 3, de cerca */}
      <path d={`M${r1(LX - uy * LR)} ${r1(LY + ux * LR)}L${r1(px - uy * 10)} ${r1(py + ux * 10)}L${r1(px + uy * 10)} ${r1(py - ux * 10)}L${r1(LX + uy * LR)} ${r1(LY - ux * LR)}z`} fill={NARANJA} opacity=".22" />
      <clipPath id="vbdlupa">
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <circle cx={LX} cy={LY} r={LR + 3} fill="#e8f1f8" />
      <g clipPath="url(#vbdlupa)">
        <Tubo c={c} id="f1" l={g} t={MARINO} r={0.11} de={-0.8} a={-0.2} />
        <Chumacera c={c} id="k" o={CERCA} en={[0, 0, 0]} piso={-0.9} r={0.27} />
        <Tubo c={c} id="f2" l={g} t={MARINO} r={0.11} de={0.23} a={0.9} />
      </g>
      <circle cx={LX} cy={LY} r={LR} fill="none" stroke={NARANJA} strokeWidth="6" />
      <path d={`M${r1(cable[0])} ${r1(cable[1])}C${r1(cable[0])} ${r1(cable[1] - 34)} ${r1(cable[0] + 60)} ${r1(cable[1] - 40)} ${r1(cable[0] + 110)} ${r1(cable[1] - 18)}S 500 -92 531 -66`} fill="none" stroke={AZUL} strokeWidth="4.5" strokeLinecap="round" />
      <Punta o={CERCA} en={[-0.29, -0.02, 0]} dir={[-1, 0, 0]} largo={0.78} ancho={14} />
      <Punta o={CERCA} en={[0, 0, 0.36]} dir={[0, 0, 1]} largo={0.52} ancho={14} />
      <Punta o={CERCA} en={[-0.22, 0.16, -0.14]} dir={[0, 1, 0]} largo={0.5} ancho={14} />
      <Acelerometro c={c} id="s" o={CERCA} en={cima} k={0.62} />
      <Analizador x={478} y={-56} />
      <g {...letra}>
        <text x="146" y="-52" textAnchor="end">Vertical</text>
        <text x="138" y="142" textAnchor="end">Horizontal</text>
        <text x="396" y="136">Axial</text>
      </g>
    </svg>
  );
}
