import type { P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, MARINO, vista } from "../balanceo/solidos";
import { Bloque } from "../termicas/trazos";
import { OJO, Puesto, TALLA, lugar, type Equipo } from "./equipos";
import { ROJO } from "./figuras";
import { NARANJA, r1, type Problema } from "./calculos";
import css from "./energia.module.css";

/**
 * La planta en una línea que acompaña la historia: de la calle al motor. En
 * "revisa" señala el punto de conexión, que es donde mira el Código de Red; con
 * un problema, quién lo provoca y quién lo sufre. Necesita SurtidoEnergia.
 */

const l = vista(OJO);
const Z = { entrada: -5.4, medidor: -4.12, transformador: -2.12, tablero: 0.42, variador: 2.36, motor: 4.2 };
const NOMBRES: [keyof typeof Z, string][] = [["entrada", "Acometida"], ["medidor", "Medición"], ["transformador", "Transformador"], ["tablero", "Tablero"], ["variador", "Variador"], ["motor", "Motor"]];

type Lugar = keyof typeof Z;
/** `callado`: también lo sufre, pero sin letrero, para que no se encimen. */
const QUIEN: Record<Problema, { provoca?: Lugar; sufre: Lugar[]; callado?: Lugar; duda?: Lugar }> = {
  armonicos: { provoca: "variador", sufre: ["transformador", "motor"] },
  potencia: { provoca: "motor", sufre: ["transformador"], callado: "medidor" },
  desbalance: { provoca: "tablero", sufre: ["motor"] },
  caida: { duda: "tablero", sufre: ["variador"] },
};

interface PlantaProps {
  modo: "revisa" | Problema;
  /** En alta tensión llega una torre en lugar del poste. */
  alta?: boolean;
  /** "ancha" para computadora, "chica" para celular: solo cambia la letra. */
  forma?: "ancha" | "chica";
  /** Con el nombre de cada equipo. */
  nombres?: boolean;
  sobre?: "claro" | "marino";
  textos?: { revisa: string; provoca: string; sufre: string; duda: string };
  titulo?: string;
}

const TEXTOS = { revisa: "Aquí se revisa", provoca: "Lo provoca", sufre: "Lo sufre", duda: "¿Qué la provocó?" };
const deEquipo = (k: Lugar, alta?: boolean): Equipo => (k === "entrada" ? (alta ? "torre" : "poste") : k);

/** Elipse sobre el piso, alrededor de un equipo. */
const cerco = (z: number, r: number) => l.linea(Array.from({ length: 40 }, (_, k): P3 => [0.95 * Math.sin((k * Math.PI) / 20), 0.01, z + r * Math.cos((k * Math.PI) / 20)]), true);

export default function Planta({ modo, alta, forma = "ancha", nombres = false, sobre = "claro", textos = TEXTOS, titulo }: PlantaProps) {
  const letra = forma === "chica" ? 46.5 : nombres ? 30 : 40;
  const quien = modo === "revisa" ? undefined : QUIEN[modo];
  const [x0, x1] = [lugar([0, 0, -6.45])[0] - (nombres ? 34 : 0), lugar([0, 0, 5.8])[0]];
  const piso = lugar([-1.2, 0, 5.2])[1] + (nombres ? 70 : 34);
  const techo = lugar([0, alta ? 3.9 : 3.35, Z.entrada])[1] - 14;

  const letrero = (k: Lugar, clase: "provoca" | "sufre" | "duda" | "revisa") => {
    const { alto } = TALLA[deEquipo(k, alta)];
    const [x, y] = lugar([0, alto, Z[k]]);
    const texto = textos[clase];
    const [w, h] = [texto.length * letra * 0.55 + letra * (clase === "sufre" ? 2.1 : 1.1), letra * 1.62];
    const cx = Math.min(x1 - w / 2 - 4, Math.max(x0 + w / 2 + 4, x));
    const base = y - 30 - (clase === "revisa" ? 34 : clase === "duda" ? letra * (forma === "ancha" ? 0.9 : 1.15) : clase === "provoca" && k === "variador" ? letra * (forma === "ancha" ? 0.2 : 0.6) : 0);
    const [fondo, tinta, borde] = clase === "sufre" ? ["#fff", ROJO, ROJO] : clase === "duda" ? [AZUL, "#fff", "#fff"] : [NARANJA, AZUL, AZUL];
    return (
      <g key={`${modo}${k}${clase}`} className={css.llega}>
        <path d={`M${r1(x)} ${r1(base - 2)}V${r1(y - 2)}`} stroke={clase === "sufre" ? ROJO : sobre === "marino" ? NARANJA : AZUL} strokeWidth="4" strokeLinecap="round" />
        <rect x={r1(cx - w / 2)} y={r1(base - h)} width={r1(w)} height={r1(h)} rx="5" fill={fondo} stroke={borde} strokeWidth="3" />
        {clase === "sufre" && (
          <g transform={`translate(${r1(cx - w / 2 + letra * 0.95)} ${r1(base - h / 2)}) scale(${letra / 42})`} strokeLinecap="round">
            <path d="M0 -21L21 0L0 21L-21 0z" fill={ROJO} />
            <path d="M0 -9V2M0 8.6V8.7" stroke="#fff" strokeWidth="4.8" />
          </g>
        )}
        <text x={r1(cx + (clase === "sufre" ? letra * 0.6 : 0))} y={r1(base - h / 2 + letra * 0.35)} textAnchor="middle" fontSize={letra} fontWeight="800" fill={tinta}>{texto}</text>
      </g>
    );
  };

  return (
    <svg viewBox={[x0, techo, x1 - x0, piso - techo].map(Math.round).join(" ")} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {/* el piso y el ducto por donde va la energía */}
      <Bloque c={{ id: "enpl" }} l={l} t={HIERRO} x={[-1.05, 1.05]} y={[-0.2, 0]} z={[-6, 5.3]} luz={sobre === "claro" ? -0.12 : -0.06} />
      {quien && [...quien.sufre, ...(quien.callado ? [quien.callado] : [])].map((k) => <path key={k} d={cerco(Z[k], TALLA[deEquipo(k)].ancho + 0.1)} fill="#f3c9c9" stroke={ROJO} strokeWidth="3" strokeDasharray="9 7" />)}
      {quien?.provoca && <path d={cerco(Z[quien.provoca], TALLA[deEquipo(quien.provoca)].ancho + 0.1)} fill="#ffdc9d" stroke={NARANJA} strokeWidth="5" />}
      {modo === "revisa" && <path d={cerco(Z.medidor, 0.6)} fill="#ffdc9d" stroke={NARANJA} strokeWidth="5" />}
      <Bloque c={{ id: "endu" }} l={l} t={MARINO} x={[-0.09, 0.09]} y={[0, 0.09]} z={[Z.entrada, Z.motor]} />
      <path d={l.linea([[0, 0.09, Z.entrada], [0, 0.09, Z.motor]])} stroke={NARANJA} strokeWidth="5" strokeLinecap="round" className={css.corre} />
      {NOMBRES.map(([k]) => <Puesto key={k} e={deEquipo(k, alta)} en={[0, 0, Z[k]]} />)}
      {quien?.sufre.map((k) => {
        /* sale calor de lo que sufre */
        const [x, y] = lugar([-0.2, TALLA[deEquipo(k)].alto * 0.9, Z[k] + TALLA[deEquipo(k)].ancho * 0.9]);
        return modo === "armonicos" || modo === "desbalance" ? <path key={k} d={[0, 17, 34].map((d) => `M${r1(x + d)} ${r1(y)}q-9 -12 0 -24t0 -24`).join("")} fill="none" stroke={ROJO} strokeWidth="5" strokeLinecap="round" className={css.calienta} /> : null;
      })}
      {nombres && NOMBRES.map(([k, n]) => {
        const [x, y] = lugar([-1.05, -0.2, Z[k]]);
        return <text key={k} x={r1(x + 6)} y={r1(y + letra * (k === "medidor" ? 1.75 : 1.3))} textAnchor="middle" fontSize={letra * 0.95} fontWeight="700" fill={sobre === "claro" ? AZUL : "#fff"}>{n}</text>;
      })}
      {modo === "revisa" && letrero("medidor", "revisa")}
      {quien?.sufre.map((k) => letrero(k, "sufre"))}
      {quien?.duda && letrero(quien.duda, "duda")}
      {quien?.provoca && letrero(quien.provoca, "provoca")}
    </svg>
  );
}
