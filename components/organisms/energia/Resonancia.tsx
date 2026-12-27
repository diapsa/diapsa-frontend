import type { CSSProperties } from "react";
import type { P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, MARINO, vista } from "../balanceo/solidos";
import { Bloque } from "../termicas/trazos";
import { OJO, Puesto, lugar, type Equipo } from "./equipos";
import { ROJO } from "./figuras";
import { ARMONICOS, NARANJA, r1, veces, type Banco } from "./calculos";
import { TENSION } from "./Ondas";
import css from "./energia.module.css";

/**
 * Por qué no basta con comprar capacitores. La misma planta de cerca, con el
 * lugar donde se enchufa el banco, y por qué se amplifica un armónico. Todo va
 * sobre marino. La onda de cada caso está en OndaBanco.
 */

const l = vista(OJO);
const DONDE: Record<"transformador" | "tablero" | "reactor" | "banco" | "variador" | "motor", P3> = {
  transformador: [0, 0, -3.35],
  tablero: [0, 0, -0.75],
  reactor: [-0.25, 0, 1.15],
  banco: [-0.25, 0, 2.85],
  variador: [2.35, 0, 0.5],
  motor: [2.35, 0, 2.3],
};
const pieza = (e: Equipo, k: keyof typeof DONDE) => <Puesto e={e} en={DONDE[k]} />;
const ducto = (x: [number, number], z: [number, number]) => <Bloque c={{ id: "endb" }} l={l} t={MARINO} x={x} y={[0, 0.09]} z={z} />;

interface EscenaBancoProps {
  banco: Banco;
  forma?: "ancha" | "chica";
  textos?: { mide: string; hueco: string; reactor: string };
  titulo?: string;
}

/** La planta de cerca. Al cambiar `banco`, el gabinete y el reactor se enchufan en su lugar. */
export function EscenaBanco({ banco, forma = "ancha", textos = { mide: "Aquí medimos", hueco: "Aquí va el banco", reactor: "Reactor" }, titulo }: EscenaBancoProps) {
  const letra = forma === "ancha" ? 29.5 : 43;
  const [x0, y0, x1, y1] = [-468, -268, 506, 214];
  const chapa = (texto: string, [x, y]: [number, number], a: [number, number], fondo: string, tinta: string) => {
    const [w, h] = [texto.length * letra * 0.54 + letra * 1.1, letra * 1.6];
    return (
      <>
        <path d={`M${r1(x)} ${r1(y)}L${r1(a[0])} ${r1(a[1])}`} stroke={NARANJA} strokeWidth="4" strokeLinecap="round" />
        <rect x={r1(x - w / 2)} y={r1(y - h / 2)} width={r1(w)} height={r1(h)} rx="5" fill={fondo} stroke={NARANJA} strokeWidth="3" />
        <text x={r1(x)} y={r1(y + letra * 0.35)} textAnchor="middle" fontSize={letra} fontWeight="800" fill={tinta}>{texto}</text>
      </>
    );
  };
  const punto = lugar([0, 0.1, -1.98]);
  const [bx, by] = lugar(DONDE.banco);
  const [rx, ry] = lugar([DONDE.reactor[0], 0, DONDE.reactor[2]]);
  const cerco = l.linea(Array.from({ length: 40 }, (_, k): P3 => [DONDE.banco[0] + 0.86 * Math.sin((k * Math.PI) / 20), 0.01, DONDE.banco[2] + 1.12 * Math.cos((k * Math.PI) / 20)]), true);
  return (
    <svg data-banco={banco} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <Bloque c={{ id: "enpb" }} l={l} t={HIERRO} x={[-1.25, 3.2]} y={[-0.2, 0]} z={[-4.55, 3.95]} luz={-0.06} />
      {/* lo que cuelga del tablero */}
      {ducto([0, 2.44], [-0.1, 0.08])}
      {ducto([2.26, 2.44], [0.08, 2.3])}
      {pieza("variador", "variador")}
      {pieza("motor", "motor")}
      {ducto([-0.09, 0.09], [-3.35, -0.75])}
      {ducto([-0.34, -0.16], [-0.75, 2.85])}
      <path d={l.linea([[0, 0.09, -3.35], [0, 0.09, -0.75]])} stroke={NARANJA} strokeWidth="5" strokeLinecap="round" className={css.corre} />
      {pieza("transformador", "transformador")}
      {pieza("tablero", "tablero")}
      <g className={css.reactor}>{pieza("reactor", "reactor")}</g>
      <g className={css.hueco}>
        {pieza("hueco", "banco")}
        {chapa(textos.hueco, [bx - 96, by + 104], [bx - 20, by + 44], "#002338", "#fff")}
      </g>
      <g className={css.crece}><path d={cerco} fill="#f3c9c9" stroke={ROJO} strokeWidth="4" strokeDasharray="10 7" /></g>
      <g className={css.banco}><g className={css.tiembla}>{pieza("banco", "banco")}</g></g>
      <g className={css.crece}>
        <path d={[-34, -6, 22].map((d) => `M${r1(bx + d)} ${r1(by - 158)}q-11 -14 0 -28t0 -28`).join("")} fill="none" stroke="#ff7a6b" strokeWidth="6" strokeLinecap="round" className={css.calienta} />
      </g>
      <g className={css.reactor}>{chapa(textos.reactor, [rx + 6, ry + 104], [rx, ry + 26], "#002338", "#fff")}</g>
      {chapa(textos.mide, [punto[0] - 30, punto[1] + 128], [punto[0], punto[1] + 14], NARANJA, AZUL)}
      <circle cx={r1(punto[0])} cy={r1(punto[1])} r="14" fill="none" stroke={NARANJA} strokeWidth="5" />
    </svg>
  );
}

/* ---------- por qué pasa ---------- */

/** Un columpio que recibe el empujón justo cuando regresa. */
export function Columpio({ titulo }: { titulo?: string }) {
  const arco = (g: number) => {
    const R = 122;
    const p = (s: number) => `${r1(150 + s * R * Math.sin((g * Math.PI) / 180))} ${r1(22 + R * Math.cos((g * Math.PI) / 180))}`;
    return `M${p(-1)}A${R} ${R} 0 0 0 ${p(1)}`;
  };
  return (
    <svg viewBox="0 0 300 190" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <ellipse cx="150" cy="178" rx="132" ry="9" fill="#fff" opacity=".12" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[12, 22, 32].map((g, k) => <path key={g} d={arco(g)} stroke={NARANJA} strokeWidth="3" strokeDasharray="2 8" opacity={0.45 + k * 0.25} />)}
        <path d="M50 178L84 20M118 178L84 20M182 178L216 20M250 178L216 20" stroke={AZUL} strokeWidth="13" />
        <path d="M50 178L84 20M118 178L84 20M182 178L216 20M250 178L216 20" stroke="#c9dce8" strokeWidth="9" />
        <path d="M80 20H220" stroke={AZUL} strokeWidth="15" />
        <path d="M80 20H220" stroke="#e8f1f8" strokeWidth="11" />
      </g>
      {/* cada cuerda cuelga de su punto; el asiento se queda nivelado */}
      {[-22, 22].map((dx) => (
        <g key={dx} transform={`translate(${150 + dx} 22)`}>
          <path d="M0 0V122" stroke="#fff" strokeWidth="3" className={css.mece} style={{ "--de": "32deg", "--a": "-32deg", transform: "rotate(32deg)" } as CSSProperties} />
        </g>
      ))}
      <g transform="translate(150 22)">
        <g className={css.mece} style={{ "--de": "32deg", "--a": "-32deg", transform: "rotate(32deg)" } as CSSProperties}>
          <g transform="translate(0 122)">
            <path d="M-32 0H32V10H-32z" fill={NARANJA} stroke={AZUL} strokeWidth="2" className={css.mece} style={{ "--de": "-32deg", "--a": "32deg", transform: "rotate(-32deg)" } as CSSProperties} />
          </g>
        </g>
      </g>
      <g className={css.empuja}>
        <path d="M6 116H44M31 103L45 116L31 129" fill="none" stroke={NARANJA} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Cuánto crece cada armónico con un tamaño de banco. La raya es "sin banco". */
export function Tamano({ kvar, textos = { crece: "Crece el", banco: "kVAr" } }: { kvar: number; textos?: { crece: string; banco: string } }) {
  const vs = ARMONICOS.map(({ h }) => ({ h, v: veces(h, "solo", kvar) }));
  const peor = vs.reduce((a, b) => (b.v > a.v ? b : a));
  const Y = (v: number) => r1(122 - v * 17.5);
  return (
    <svg viewBox="0 0 124 178" className="block h-auto w-full" role="img" aria-label={`Banco de ${kvar} ${textos.banco}: crece el armónico ${peor.h}, ${peor.v.toFixed(1)} veces`}>
      {vs.map(({ h, v }, k) => {
        const x = 8 + k * 28;
        const gana = h === peor.h;
        return (
          <g key={h}>
            <path d={`M${x} 122V${Y(v)}H${x + 18}V122z`} fill={gana ? "#ff7a6b" : "#6f98b0"} />
            <path d={`M${x + 18} 122V${Y(v)}l6 -4V118z`} fill={gana ? ROJO : "#3f6a85"} />
            <path d={`M${x} ${Y(v)}l6 -4h18l-6 4z`} fill={gana ? "#ffb1a7" : "#a9c6d8"} />
            {gana && <text x={x + 11} y={Y(v) - 10} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">×{v.toFixed(1)}</text>}
            <text x={x + 10} y="141" textAnchor="middle" fontSize="16" fontWeight={gana ? 800 : 600} fill={gana ? "#ffb1a7" : "#fff"}>{h}</text>
          </g>
        );
      })}
      <path d={`M2 ${Y(1)}H122`} stroke="#fff" strokeWidth="2" strokeDasharray="5 5" />
      <text x="62" y="168" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{kvar} {textos.banco}</text>
    </svg>
  );
}

/** Para el ingeniero: cuántas veces crece cada orden, con y sin reactor. */
export function CurvaResonancia({ forma = "ancha", textos = { solo: "Banco sin reactor", reactor: "Con reactor", eje: "Orden del armónico" }, titulo }: { forma?: "ancha" | "alta"; textos?: { solo: string; reactor: string; eje: string }; titulo?: string }) {
  const ancha = forma === "ancha";
  const [ancho, alto, letra] = ancha ? [620, 290, 17] : [350, 260, 15];
  const [x0, x1, y0, y1] = [32, ancho - 13, 18, alto - letra * 2.9];
  const X = (h: number) => x0 + ((h - 1) / 12) * (x1 - x0);
  const Y = (v: number) => y1 - (Math.min(v, 7) / 7) * (y1 - y0);
  const curva = (b: Banco) => `M${Array.from({ length: 241 }, (_, k) => 1 + k * 0.05).map((h) => `${r1(X(h))} ${r1(Y(veces(h, b)))}`).join("L")}`;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <path d={ARMONICOS.map(({ h }) => `M${r1(X(h))} ${y0}V${y1}`).join("")} stroke="#fff" strokeWidth="2" opacity=".28" />
      <path d={`M${x0} ${r1(Y(1))}H${x1}`} stroke="#fff" strokeWidth="1.8" strokeDasharray="6 6" opacity=".8" />
      <path d={`M${x0} ${y1}H${x1}`} stroke="#fff" strokeWidth="2" />
      <path d={curva("reactor")} fill="none" stroke={TENSION} strokeWidth="4" strokeLinejoin="round" />
      <path d={curva("solo")} fill="none" stroke={NARANJA} strokeWidth="4.6" strokeLinejoin="round" />
      <circle cx={r1(X(7))} cy={r1(Y(veces(7, "solo")))} r="7" fill="#ff7a6b" stroke="#fff" strokeWidth="2.4" />
      <g fontSize={letra} fontWeight="700" fill="#fff">
        <text x={r1(X(7) + 14)} y={r1(Y(veces(7, "solo")) + 4)}>×{veces(7, "solo").toFixed(1)}</text>
        <text x={r1(X(8.3))} y={r1(Y(3.4))} fill="#ffc35c">{textos.solo}</text>
        <text x={r1(X(3.33))} y={r1(Y(5.7))} textAnchor="middle" fill="#a9d0e6">{textos.reactor}</text>
        {[1, 3, 5, 7, 9, 11, 13].map((h) => <text key={h} x={r1(X(h))} y={r1(y1 + letra * 1.25)} textAnchor="middle" fontWeight={h > 3 && h !== 9 ? 800 : 500}>{h}</text>)}
        {[1, 3, 5].map((v) => <text key={v} x={x0 - 8} y={r1(Y(v) + letra * 0.35)} textAnchor="end" fontWeight="500">×{v}</text>)}
        <text x={r1((x0 + x1) / 2)} y={alto - 6} textAnchor="middle" fontWeight="600">{textos.eje}</text>
      </g>
    </svg>
  );
}
