import type { P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, MARINO, vista } from "../balanceo/solidos";
import { Bloque } from "../termicas/trazos";
import { OJO, Puesto, TALLA, lugar, type Equipo } from "./equipos";
import { ROJO } from "./figuras";
import { NARANJA, r1 } from "./calculos";
import type { ClaveProblemaEnergia } from "@/types/servicio";
import css from "./energia.module.css";

/**
 * La planta en una línea, de la calle al motor. No acusa a nadie: con un letrero
 * dice dónde se nota el problema y con otro dónde medimos. Necesita SurtidoEnergia.
 */

const l = vista(OJO);
const Z: Record<Equipo, number> = { poste: -5.4, medidor: -4.12, transformador: -2.12, tablero: 0.42, variador: 2.36, motor: 4.2 };
/** Los equipos que se dibujan, en orden. */
const EN_LINEA = Object.keys(Z) as Equipo[];

/** Dónde se nota cada problema. Un solo letrero si ahí mismo se mide: el recibo, donde la planta se conecta a la red; los disparos, en el tablero. */
const DONDE: Record<ClaveProblemaEnergia, Equipo> = { potencia: "medidor", armonicos: "tablero", desbalance: "motor", caida: "variador" };
const AHI_MISMO: ClaveProblemaEnergia[] = ["potencia", "armonicos"];

interface PlantaProps {
  problema: ClaveProblemaEnergia;
  textos: { nota: string; mide: string };
  /** "ancha" para computadora, "chica" para celular: solo cambia la letra. */
  forma?: "ancha" | "chica";
}

/** Elipse sobre el piso, alrededor de un equipo. */
const cerco = (e: Equipo) => l.linea(Array.from({ length: 40 }, (_, k): P3 => [0.95 * Math.sin((k * Math.PI) / 20), 0.01, Z[e] + (TALLA[e].ancho + 0.1) * Math.cos((k * Math.PI) / 20)]), true);

export default function Planta({ problema, textos, forma = "ancha" }: PlantaProps) {
  const letra = forma === "chica" ? 46.5 : 36;
  const donde = DONDE[problema];
  const juntos = AHI_MISMO.includes(problema);
  const [x0, x1] = [lugar([0, 0, -6.45])[0], lugar([0, 0, 5.8])[0]];
  const piso = lugar([-1.2, 0, 5.2])[1] + 34;
  const techo = lugar([0, 3.35, Z.poste])[1] - 14;

  /* el letrero rojo no tapa equipos: empieza a la derecha de lo que tiene a la izquierda, o pasa por arriba */
  const [tablero, variador] = (["tablero", "variador"] as const).map((e) => lugar([0.46, 0, Z[e] + TALLA[e].ancho - 0.05])[0]);
  const libre = { potencia: lugar([-0.4, 0, Z.poste])[0] + 30, armonicos: x0, desbalance: forma === "chica" ? tablero : variador, caida: tablero }[problema];
  const alza = { potencia: 0, armonicos: letra * 0.7, desbalance: forma === "chica" ? letra * 1.1 : 0, caida: 0 }[problema];

  const letrero = (e: Equipo, clase: "nota" | "mide") => {
    const [x, y] = lugar([0, TALLA[e].alto, Z[e]]);
    const nota = clase === "nota";
    /* a la derecha del tablero hay poco lugar: ahí va en dos renglones */
    const corte = nota && !juntos ? textos.nota.lastIndexOf(" ") : -1;
    const renglones = corte > 0 ? [textos.nota.slice(0, corte), textos.nota.slice(corte + 1)] : [textos[clase]];
    const [w, h] = [Math.max(...renglones.map((t) => t.length)) * letra * 0.55 + letra * (nota ? 2.1 : 1.1), letra * (0.52 + 1.1 * renglones.length)];
    const cx = Math.min(x1 - w / 2 - 4, Math.max((nota ? libre : x0) + w / 2 + 4, x));
    /* "Aquí medimos" va más arriba, para que los dos no se encimen */
    const base = y - 30 - (nota ? alza : letra * (forma === "chica" ? 2.6 : 1.9));
    return (
      <g key={`${problema}${clase}`} className={css.llega}>
        <path d={`M${r1(x)} ${r1(base - 2)}V${r1(y - 2)}`} stroke={nota ? ROJO : AZUL} strokeWidth="4" strokeLinecap="round" />
        <rect x={r1(cx - w / 2)} y={r1(base - h)} width={r1(w)} height={r1(h)} rx="5" fill={nota ? "#fff" : NARANJA} stroke={nota ? ROJO : AZUL} strokeWidth="3" />
        {nota && (
          <g transform={`translate(${r1(cx - w / 2 + letra * 0.95)} ${r1(base - h / 2)}) scale(${letra / 42})`} strokeLinecap="round">
            <path d="M0 -21L21 0L0 21L-21 0z" fill={ROJO} />
            <path d="M0 -9V2M0 8.6V8.7" stroke="#fff" strokeWidth="4.8" />
          </g>
        )}
        <text textAnchor="middle" fontSize={letra} fontWeight="800" fill={nota ? ROJO : AZUL}>
          {renglones.map((t, k) => (
            <tspan key={t} x={r1(cx + (nota ? letra * 0.6 : 0))} y={r1(base - h / 2 + letra * (0.35 + 1.1 * (k - (renglones.length - 1) / 2)))}>{t}</tspan>
          ))}
        </text>
      </g>
    );
  };
  /* sale calor del motor */
  const [cx, cy] = lugar([-0.2, TALLA.motor.alto * 0.9, Z.motor + TALLA.motor.ancho * 0.9]);

  return (
    <svg viewBox={[x0, techo, x1 - x0, piso - techo].map(Math.round).join(" ")} className="block h-auto w-full" aria-hidden="true">
      {/* el piso y el ducto por donde va la energía */}
      <Bloque c={{ id: "enpl" }} l={l} t={HIERRO} x={[-1.05, 1.05]} y={[-0.2, 0]} z={[-6, 5.3]} luz={-0.12} />
      {!juntos && <path d={cerco("tablero")} fill="#ffdc9d" stroke={NARANJA} strokeWidth="5" />}
      <path d={cerco(donde)} fill="#f3c9c9" stroke={ROJO} strokeWidth="3" strokeDasharray="9 7" />
      <Bloque c={{ id: "endu" }} l={l} t={MARINO} x={[-0.09, 0.09]} y={[0, 0.09]} z={[Z.poste, Z.motor]} />
      <path d={l.linea([[0, 0.09, Z.poste], [0, 0.09, Z.motor]])} stroke={NARANJA} strokeWidth="5" strokeLinecap="round" className={css.corre} />
      {EN_LINEA.map((e) => <Puesto key={e} e={e} en={[0, 0, Z[e]]} />)}
      {problema === "desbalance" && <path d={[0, 17, 34].map((d) => `M${r1(cx + d)} ${r1(cy)}q-9 -12 0 -24t0 -24`).join("")} fill="none" stroke={ROJO} strokeWidth="5" strokeLinecap="round" className={css.calienta} />}
      {!juntos && letrero("tablero", "mide")}
      {letrero(donde, "nota")}
    </svg>
  );
}
