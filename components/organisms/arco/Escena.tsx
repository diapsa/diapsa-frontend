import type { CSSProperties } from "react";
import type { ClaveTablero, EstadoTablero, MudaArco, ServiceArcoElectrico } from "@/types/servicio";
import css from "./arco.module.css";
import Gabinete from "./Gabinetes";
import Persona from "./Persona";
import { AZUL, GRIS, NARANJA, ROJO, r1 } from "./piezas";

/**
 * El tablero, el piso con sus dos líneas y la persona ya vestida.
 * La línea de arco se mueve con la energía; la de descarga depende del voltaje
 * y siempre está en el mismo lugar. Hasta 130 cm las líneas guardan su
 * proporción; las de más de 2 metros van después de un corte en el piso.
 * En celular salen menos letreros, y más grandes.
 */

/** El frente del tablero, y lo que mide un centímetro. */
const CERO = 196;
const cm = (n: number) => CERO + n * 2;
/** Después del corte ya no hay proporción, solo orden. */
const LEJOS: Record<string, number> = { "2.5 metros": 488, "4.5 metros": 545 };
const linea = (dice: string) => LEJOS[dice] ?? cm(parseFloat(dice));
const DESCARGA = cm(100);
const CORTE = 458;
/** El centro de la persona. Si no se abre, se queda del otro lado de la línea, y se ve más lejos. */
const AQUI = 332;
const AFUERA = [630, 77, 0.86] as const;
const ANCHO = 712;
const [PARED, FRENTE] = [408, 494];

/** Las líneas se abren hacia quien mira. */
const abre = (x: number) => r1(x + (x - AQUI) * 0.1);
const tinta = (viste: MudaArco) => (viste === "algodon" ? GRIS : viste === "noSeAbre" ? ROJO : NARANJA);

/** A qué parte del cuerpo señala cada letrero, y a qué altura va. */
const PUNTOS: Record<Exclude<MudaArco, "noSeAbre">, [y: number, px: number, py: number][]> = {
  algodon: [[42, 364, 38], [92, 359, 63], [150, 386, 150], [232, 424, 262], [330, 384, 446]],
  careta: [[34, 366, 46], [96, 350, 70], [146, 370, 108], [206, 388, 180], [274, 426, 262], [350, 384, 446]],
  capucha: [[42, 376, 34], [108, 364, 66], [188, 400, 190], [262, 430, 262], [350, 384, 446]],
};
/** En celular solo caben dos: la ropa y los guantes. */
const MOVIL: Record<Exclude<MudaArco, "noSeAbre">, [cual: number, y: number][]> = {
  algodon: [[2, 138], [3, 280]],
  careta: [[3, 158], [4, 296]],
  capucha: [[2, 158], [3, 296]],
};

/** Parte un letrero en los menos renglones que quepan junto a la persona, de largo parecido. */
function renglones(texto: string, tope: number) {
  const parte = (cabe: number) =>
    texto.replace(/(\d) cal/, "$1\u00a0cal").split(" ").reduce<string[]>((r, p) => {
      const u = r.length - 1;
      if (u >= 0 && `${r[u]} ${p}`.length <= cabe) r[u] += ` ${p}`;
      else r.push(p);
      return r;
    }, []);
  let r = parte(tope);
  for (let t = tope - 1; t > 6; t--) {
    const corta = parte(t);
    if (corta.length > r.length || Math.max(...corta.map((l) => l.length)) > t) break;
    r = corta;
  }
  return r;
}

/** Con esto ningún letrero baja de 14 px, ni en celular. */
const LETRA = "[font-size:28.5px] lg:[font-size:21px]";

function Letrero({ x, y, texto, tope = 19, fin = false }: { x: number; y: number; texto: string; tope?: number; fin?: boolean }) {
  const r = renglones(texto, tope);
  return (
    <text x={x} y={y} className={LETRA} textAnchor={fin ? "end" : "start"} fontWeight="700" letterSpacing="-.35" fill={AZUL}>
      {r.map((t, i) => (
        <tspan key={t} x={x} dy={`${i ? 1.06 : r1((0.33 - (r.length - 1) * 0.53) * 100) / 100}em`}>{t}</tspan>
      ))}
    </text>
  );
}

const Guia = ({ d, a: [x, y] }: { d: string; a: [number, number] }) => (
  <>
    <path d={`${d}L${x} ${y}`} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
    <path d={`${d}L${x} ${y}`} fill="none" stroke={AZUL} strokeWidth="2" strokeLinejoin="round" />
    <circle cx={x} cy={y} r="4.4" fill={AZUL} stroke="#fff" strokeWidth="1.6" />
  </>
);

function Senas({ viste, dice }: { viste: MudaArco; dice: string[] }) {
  if (viste === "noSeAbre")
    return (
      <>
        {/* la puerta, el candado que trae en la mano y dónde se queda */}
        <Guia d="M232 156" a={[176, 156]} />
        <Letrero x={240} y={156} texto={dice[0]} />
        <Guia d="M508 262" a={[553, 338]} />
        <Letrero x={500} y={262} texto={dice[1]} fin />
        <Guia d="M508 368" a={[596, 396]} />
        <Letrero x={500} y={368} texto={dice[2]} fin />
      </>
    );
  return (
    <>
      <g className="max-lg:hidden">
        {dice.map((t, i) => {
          const [y, px, py] = PUNTOS[viste][i];
          return (
            <g key={t}>
              <Guia d={`M462 ${y}H448`} a={[px, py]} />
              <Letrero x={469} y={y} texto={t} />
            </g>
          );
        })}
      </g>
      <g className="lg:hidden">
        {MOVIL[viste].map(([i, y]) => (
          <g key={i}>
            <Guia d={`M452 ${y}H440`} a={[PUNTOS[viste][i][1], PUNTOS[viste][i][2]]} />
            <Letrero x={459} y={y} texto={dice[i]} tope={12} />
          </g>
        ))}
      </g>
    </>
  );
}

/** Cuánto calor. Sin `voltaje`, el dato va aparte. */
function Placa({ textos, energia, voltaje, color, ancho = 236, ...resto }: { textos: Props["textos"]; energia: string; voltaje?: string; color: string; ancho?: number; transform: string; className?: string }) {
  return (
    <g aria-hidden="true" {...resto}>
      <rect width={ancho} height="66" rx="3" fill="#fff" stroke={AZUL} strokeWidth="2.4" />
      <rect width="8" height="66" fill={color} />
      <text x="19" y="24" fontSize="20.5" fontWeight="600" letterSpacing="-.3" fill={AZUL}>{textos.placa}</text>
      {voltaje && <text x={ancho - 10} y="24" fontSize="20.5" letterSpacing="-.3" fontWeight="600" textAnchor="end" fill={GRIS}>{voltaje}</text>}
      <text x="19" y="54" fontSize="28" fontWeight="800" letterSpacing="-1.1" fill={AZUL}>{energia}</text>
    </g>
  );
}

interface Props {
  tablero: ClaveTablero;
  voltaje: string;
  estado: EstadoTablero;
  /** Cómo se vestía antes de que la protección disparara más rápido. */
  antes?: EstadoTablero;
  textos: ServiceArcoElectrico["tableros"];
  className?: string;
}

export default function Escena({ tablero, voltaje, estado, antes, textos, className = "" }: Props) {
  const { viste, energia } = estado;
  const id = `ar-${tablero}${antes ? "-r" : ""}`;
  const x = linea(estado.linea);
  const color = tinta(viste);
  const cerrado = viste === "noSeAbre";
  const lejos = x > AQUI;
  const placa = { textos, energia, color };
  return (
    <svg viewBox={`0 0 ${ANCHO} 536`} className={`block max-lg:overflow-visible ${className}`} role="img" aria-label={estado.alt}>
      <defs>
        <linearGradient id={`${id}-calor`} gradientUnits="userSpaceOnUse" x1={CERO} x2={abre(x) + 4} y1="0" y2="0">
          <stop offset="0" stopColor={color} stopOpacity={viste === "algodon" ? 0.5 : 0.55} />
          <stop offset="1" stopColor={color} stopOpacity=".06" />
        </linearGradient>
      </defs>
      {/* el piso */}
      <path d={`M-400 ${PARED}H${ANCHO + 400}V${FRENTE}H-400Z`} fill="#c9dae6" />
      <path d={`M-400 ${PARED}H${ANCHO + 400}`} stroke={AZUL} strokeWidth="2" opacity=".35" />
      {/* el calor llega hasta la línea y no más */}
      <g className={antes ? css.recoge : css.brota} style={{ "--k": antes ? r1((linea(antes.linea) - CERO) / (x - CERO)) : 0 } as CSSProperties}>
        <path d={`M${CERO} 96H${x}V${PARED}H${CERO}Z`} fill={`url(#${id}-calor)`} opacity=".4" />
        <path d={`M${CERO} ${PARED}H${x}L${abre(x)} ${FRENTE}H${abre(CERO)}Z`} fill={`url(#${id}-calor)`} />
      </g>
      <Gabinete id={tablero} cerrado={cerrado} />
      {!cerrado && (
        <>
          <path d={`M${DESCARGA} ${PARED + 2}L${abre(DESCARGA)} ${FRENTE}`} stroke="#fff" strokeWidth="9" />
          <path d={`M${DESCARGA} ${PARED + 2}L${abre(DESCARGA)} ${FRENTE}`} stroke={AZUL} strokeWidth="5" strokeDasharray="13 8" />
        </>
      )}
      {/* el corte: de aquí en adelante hay más piso del que cabe */}
      {x > CORTE && (
        <>
          <path d={`M${CORTE} ${PARED - 1}l8 22l-12 20l14 22l-10 24h13l10 -24l-14 -22l12 -20l-8 -22Z`} fill="#e8f1f8" />
          <path d={`M${CORTE} ${PARED}l8 21l-12 20l14 22l-10 23M${CORTE + 13} ${PARED}l8 21l-12 20l14 22l-10 23`} fill="none" stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />
        </>
      )}
      <g className={antes ? css.desliza : undefined} style={antes ? ({ "--de": `${linea(antes.linea) - x}px` } as CSSProperties) : undefined}>
        <path d={`M${x} ${PARED + 2}L${abre(x)} ${FRENTE}`} stroke="#fff" strokeWidth="12" />
        <path d={`M${x} ${PARED + 2}L${abre(x)} ${FRENTE}`} stroke={color} strokeWidth="8" />
      </g>
      {/* los letreros del piso */}
      <g className={LETRA} fontWeight="800" letterSpacing="-.5" aria-hidden="true">
        {!cerrado && (
          <text x={lejos ? 426 : 446} y="524" textAnchor="end" fill={AZUL}>{textos.lineaDescarga}</text>
        )}
        <text x={!lejos ? 12 : Math.max(442, abre(x) - 40)} y="524" fill={color === NARANJA ? "#b45f00" : color}>{`${textos.lineaArco}: ${estado.linea.replace("metros", "m")}`}</text>
      </g>
      <Placa {...placa} voltaje={voltaje} transform="translate(10 8)" className="max-lg:hidden" />
      {cerrado ? (
        <Placa {...placa} voltaje={voltaje} transform="translate(206 4) scale(1.4)" className="lg:hidden" />
      ) : (
        <>
          <Placa {...placa} ancho={194} transform="translate(12 2) scale(1.4)" className="lg:hidden" />
          <g className="lg:hidden" aria-hidden="true">
            <rect x="459" y="4" width="104" height="44" rx="3" fill="#fff" stroke={AZUL} strokeWidth="2.6" />
            <text x="511" y="36" fontSize="28.5" fontWeight="700" letterSpacing="-.5" textAnchor="middle" fill={AZUL}>{voltaje}</text>
          </g>
        </>
      )}
      <g transform={cerrado ? `translate(${AFUERA[0]} ${AFUERA[1]}) scale(${AFUERA[2]})` : `translate(${AQUI} 14)`}>
        <Persona viste={viste} id={id} deja={antes?.viste === "careta" ? "careta" : undefined} />
      </g>
      <g aria-hidden="true">
        <Senas viste={viste} dice={textos.senas[viste]} />
      </g>
    </svg>
  );
}
