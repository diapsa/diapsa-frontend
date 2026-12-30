import { memo } from "react";
import { ACERO, AMBAR, AZUL, Arcos, CLARA, Detector, GOMA, L, LAMINA, Metal, NEGRA, OSCURO, PINTADO, SOMBRA, Tubo, fina, r1 } from "./piezas";

/**
 * La red de aire: compresor, tubería principal y tres bajadas. La fuga no se
 * ve, porque el aire no se ve: solo salen los arcos de lo que ya se oyó, y
 * crecen con el nivel, nunca con el tamaño de un agujero.
 */

export const ANCHO = 720;
export const ALTO = 444;

/** Del recorrido (0 a 100) al dibujo, y de regreso. */
export const aPantalla = (x: number) => 160 + x * 5.45;
export const deAncho = (px: number) => (px - 160) / 5.45;

/** Dónde se escucha cada punto, y hasta dónde sube el detector. Con `parte`, su nombre va en dos renglones. */
export const PUNTOS: Record<string, { en: [number, number]; boca: number; hacia: number; arcos: number; etiqueta: [number, number]; nombre: [number, number]; parte?: boolean }> = {
  tuberia: { en: [214, 72], boca: 104, hacia: 90, arcos: 0, etiqueta: [0, 0], nombre: [252, 20] },
  filtro: { en: [351, 176], boca: 212, hacia: 58, arcos: 3, etiqueta: [372, 124], nombre: [341, 90] },
  conexion: { en: [503, 180], boca: 222, hacia: 58, arcos: 5, etiqueta: [536, 124], nombre: [503, 86], parte: true },
  manguera: { en: [646, 170], boca: 210, hacia: 58, arcos: 4, etiqueta: [672, 122], nombre: [642, 90] },
};

const PARADAS: [number, number][] = [
  [0, 104],
  [10, 104],
  [35, 212],
  [62, 222],
  [88, 210],
  [100, 210],
];
/** El detector sigue la altura de la red, sin escalones. */
function boca(x: number) {
  const i = Math.max(
    1,
    PARADAS.findIndex(([p]) => p >= x),
  );
  const [[a, A], [b, B]] = [PARADAS[i - 1], PARADAS[i]];
  return A + (B - A) * (0.5 - Math.cos(((x - a) / (b - a)) * Math.PI) / 2);
}

/* ---------- la planta, atrás ---------- */

const Planta = () => (
  <>
    <g fill="#d6e4ee" stroke="#9db7c7" strokeWidth="1.8" strokeLinejoin="round">
      {/* máquina de la izquierda */}
      <path d="M212 262H282V402H212Z" />
      <path d="M220 272H274V312H220ZM220 322H274M220 336H274M220 350H274" fill="#e5eff5" />
      <path d="M206 254H288V264H206Z" />
      {/* prensa */}
      <path d="M392 268H472V402H456V336H408V402H392Z" />
      <path d="M384 258H480V270H384ZM420 270H444V300H420ZM410 300H454V312H410Z" fill="#e5eff5" />
      {/* banda con cajas */}
      <path d="M516 374H712A7 7 0 0 1 712 388H516A7 7 0 0 1 516 374Z" fill="#c3d6e2" />
      <path d="M536 388V402M690 388V402" strokeWidth="5" />
      <path d="M596 342H632V373H596ZM656 342H692V373H656ZM614 342V373M674 342V373" fill="#e5eff5" />
    </g>
    {/* el ruido de la planta */}
    <path d="M296 292l7 -7l7 7l7 -7M296 306l7 -7l7 7l7 -7M364 326l7 -7l7 7l7 -7M488 292l7 -7l7 7l7 -7M488 306l7 -7l7 7l7 -7M640 316l7 -7l7 7l7 -7M180 246l7 -7l7 7l7 -7" fill="none" stroke="#8aa3b3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/* ---------- el compresor ---------- */

const Cilindro = ({ id, x, giro }: { id: string; x: number; giro: number }) => (
  <g transform={`translate(${x} 280) rotate(${giro})`}>
    <rect x="-12" y="-46" width="24" height="48" fill={`url(#${id}-acero)`} {...L} strokeWidth="2" />
    {[-39, -32, -25, -18, -11].map((y) => (
      <path key={y} d={`M-16 ${y}H16`} stroke={AZUL} strokeWidth="4.6" strokeLinecap="round" />
    ))}
    {[-39, -32, -25, -18, -11].map((y) => (
      <path key={y} d={`M-15 ${y - 0.4}H15`} stroke="#cddde7" strokeWidth="2" strokeLinecap="round" />
    ))}
    <rect x="-14" y="-56" width="28" height="12" rx="2" fill={SOMBRA} {...L} strokeWidth="2" />
  </g>
);

const Compresor = ({ id }: { id: string }) => (
  <>
    <ellipse cx="94" cy="404" rx="92" ry="7" fill={AZUL} opacity=".14" />
    {/* patas y tanque */}
    <path d="M40 374L34 402H56L60 374ZM132 374L128 402H150L152 374Z" fill={GOMA} {...L} />
    <path d="M44 316H142C166 316 176 332 176 350S166 384 142 384H44C20 384 10 368 10 350S20 316 44 316Z" fill={`url(#${id}-tanque)`} {...L} />
    <path d="M44 316C38 330 38 370 44 384M142 316C148 330 148 370 142 384" fill="none" stroke={AZUL} strokeWidth="1.6" opacity=".55" />
    <path d="M28 329Q36 323 50 322.6H132" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" />
    <path d="M94 384V391M88 392H100" stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
    <circle cx="94" cy="350" r="13" fill="#fff" {...L} />
    <path d="M86.5 355A9 9 0 1 1 101.5 355M94 351L99 344.6" fill="none" stroke={AZUL} strokeWidth="1.9" strokeLinecap="round" />
    {/* base, motor y cabezas */}
    <rect x="26" y="305" width="136" height="11" rx="2" fill={GOMA} {...L} />
    <rect x="26" y="264" width="52" height="38" rx="5" fill={`url(#${id}-tanque)`} {...L} />
    <path d="M34 270.5H70M34 277H70M34 283.5H70M34 290H70M34 296H70" stroke={OSCURO} strokeWidth="1.8" opacity=".6" />
    <path d="M36 302V306M68 302V306" stroke={AZUL} strokeWidth="6" />
    <Cilindro id={id} x={106} giro={-20} />
    <Cilindro id={id} x={118} giro={14} />
    <path d="M92 306V286Q92 274 104 274H126Q138 274 138 286V306Z" fill={`url(#${id}-tanque)`} {...L} />
    <circle cx="122" cy="291" r="7.6" fill={LAMINA} {...fina} />
    {/* guarda de las bandas */}
    <g transform="translate(-14 1)">
      <path d="M66 283A16 16 0 0 1 78 267L100 257A27 27 0 1 1 100 309L78 299A16 16 0 0 1 66 283Z" fill="#c4d6e1" {...L} />
      <path d="M73 283A9 9 0 0 1 81 274L102 264.4A19.4 19.4 0 1 1 102 301.6L81 292A9 9 0 0 1 73 283Z" fill="#7f9cad" {...fina} />
      <path d="M81 275V291M88 272V294.4M95 269V297.6M102 265.6V300.6M109 264.4V301.6M116 266V300M123 271V295M75 283H127M80 276H125M80 290H125" stroke="#dbe7ee" strokeWidth="1.4" />
    </g>
  </>
);

/* ---------- las tres bajadas ---------- */

/** Té, llave de paso y su maneral: es la que se cierra antes de reparar. */
const Bajada = ({ id, x, hasta }: { id: string; x: number; hasta: number }) => (
  <>
    <Tubo d={`M${x} 74V${hasta}`} w={12} />
    <path d={`M${x - 12} 71H${x + 12}V81H${x - 12}Z`} fill={SOMBRA} {...fina} />
    <path d={`M${x - 9} 96H${x + 9}V120H${x - 9}Z`} fill={`url(#${id}-acero)`} {...L} />
    <path d={`M${x - 11} 96H${x + 11}M${x - 11} 120H${x + 11}`} stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
    <circle cx={x} cy="108" r="4.4" fill={AZUL} />
    <path d={`M${x} 108L${x - 3} 90`} stroke={AZUL} strokeWidth="8" strokeLinecap="round" />
    <path d={`M${x} 108L${x - 3} 90`} stroke="#6f9cb8" strokeWidth="4" strokeLinecap="round" />
  </>
);

const Filtro = ({ id }: { id: string }) => (
  <>
    <Tubo d="M292 157C262 157 262 200 254 256" w={8} tono={NEGRA} />
    <path d="M243 246H265V256H243Z" fill={SOMBRA} {...fina} />
    <Bajada id={id} x={324} hasta={142} />
    <path d="M280 149H296V165H280Z" fill={SOMBRA} {...fina} />
    {/* cabeza con su manómetro */}
    <path d="M296 146Q296 140 302 140H346Q352 140 352 146V172H296Z" fill={`url(#${id}-pintado)`} {...L} />
    <circle cx="324" cy="156" r="11.4" fill="#fff" {...L} strokeWidth="2.2" />
    <path d="M317.4 160A7.6 7.6 0 1 1 330.6 160M324 157L328 151.6" fill="none" stroke={AZUL} strokeWidth="1.7" strokeLinecap="round" />
    {/* el vaso, con su elemento y el agua que juntó */}
    <path d="M300 178H348V228Q348 250 324 250Q300 250 300 228Z" fill="#e3f1f8" {...L} />
    <rect x="313" y="180" width="22" height="42" fill="#fff" stroke={AZUL} strokeWidth="1.5" />
    <path d="M313 187H335M313 194H335M313 201H335M313 208H335M313 215H335" stroke="#a9bcc9" strokeWidth="2" />
    <path d="M301.4 230H346.6Q345 248.6 324 248.6Q303 248.6 301.4 230Z" fill="#9fcbe2" />
    <path d="M306.5 184V230" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M300 178H348V228Q348 250 324 250Q300 250 300 228Z" fill="none" {...L} />
    <path d="M319 250H329V260H319Z" fill={SOMBRA} {...fina} />
    {/* el sello */}
    <rect x="294" y="171" width="60" height="9" rx="2" fill={GOMA} {...L} strokeWidth="2" />
  </>
);

const Conexion = ({ id }: { id: string }) => (
  <>
    <Tubo d="M486 208C486 246 434 218 432 256" w={11} tono={NEGRA} />
    <path d="M420 249H444V259H420Z" fill={SOMBRA} {...fina} />
    <Bajada id={id} x={486} hasta={146} />
    {/* hexágono, casquillo moleteado y espiga */}
    <path d="M473 142H499V160H473Z" fill={`url(#${id}-acero)`} {...L} />
    <path d="M481.4 142V160M490.6 142V160" stroke={AZUL} strokeWidth="1.4" opacity=".6" />
    <rect x="469" y="160" width="34" height="25" rx="3.4" fill={`url(#${id}-laton)`} {...L} />
    <path d={[474, 478, 482, 486, 490, 494, 498].map((x) => `M${x} 164V181`).join("")} stroke="#6b4a12" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
    <path d="M477 185H495V197H477Z" fill={`url(#${id}-acero)`} {...L} />
    <path d="M475 197H497V212H475Z" fill={SOMBRA} {...L} />
    <path d="M475 202H497M475 207H497" stroke={AZUL} strokeWidth="1.4" opacity=".6" />
  </>
);

const Manguera = ({ id }: { id: string }) => (
  <>
    {/* cilindro que empuja sobre la banda */}
    <path d="M566 306V334" stroke={AZUL} strokeWidth="11" />
    <path d="M566 306V334" stroke="#dbe7ee" strokeWidth="6" />
    <path d="M550 334H582V342H550Z" fill={GOMA} {...L} />
    <path d="M548 342H584V373H548Z" fill="#d9b98c" {...L} />
    <path d="M548 351H584M566 342V373" stroke="#8a6436" strokeWidth="1.6" />
    <rect x="551" y="232" width="30" height="66" fill={`url(#${id}-acero)`} {...L} />
    <path d="M545 218H587V234H545ZM545 296H587V308H545Z" fill={`url(#${id}-pintado)`} {...L} />
    <path d="M551 218V206M581 218V206M541 205H591" stroke={AZUL} strokeWidth="5" strokeLinecap="round" />
    <Tubo d="M626 152V192C626 220 612 226 594 226" w={15} tono={NEGRA} />
    <path d="M586 219H597V233H586Z" fill={SOMBRA} {...fina} />
    <Bajada id={id} x={626} hasta={140} />
    <path d="M616 138H636V152H616Z" fill={`url(#${id}-acero)`} {...L} />
    {/* la abrazadera, con su tornillo */}
    <rect x="614.4" y="162" width="23.2" height="11.4" rx="1.6" fill={`url(#${id}-acero)`} {...L} strokeWidth="2.1" />
    <path d="M620 165V170.6M624 165V170.6M628 165V170.6" stroke={AZUL} strokeWidth="1.4" />
    <rect x="634" y="159" width="13" height="17" rx="2" fill={CLARA} {...L} strokeWidth="2.1" />
    <path d="M640.5 163.6V171.4" stroke={AZUL} strokeWidth="2" />
  </>
);

/** Lo que no cambia: se dibuja una vez. */
const Red = memo(function Red({ id }: { id: string }) {
  return (
    <>
      <defs>
        <Metal id={`${id}-acero`} de={ACERO} />
        <Metal id={`${id}-pintado`} de={PINTADO} />
        <Metal id={`${id}-laton`} de={["#b9822a", "#ffe0a0", "#d9a441", "#8f5f16"]} />
        <Metal id={`${id}-tanque`} de={["#7ba6c0", "#a9c8da", "#5d88a3", "#2f5a75"]} y />
      </defs>
      <path d={`M0 402H${ANCHO}V${ALTO}H0Z`} fill="#c9dae6" />
      <path d={`M0 402H${ANCHO}`} stroke={AZUL} strokeWidth="2" opacity=".35" />
      <Planta />
      {/* del tanque sube a la tubería principal, que va colgada del techo */}
      <Tubo d="M160 338V84Q160 60 184 60H704" w={22} />
      <path d="M190 46V74M202 46V74M702 45V75M146 176H174M146 188H174" stroke={AZUL} strokeWidth="5" strokeLinecap="round" />
      {[238, 432, 566].map((x) => (
        <g key={x}>
          <path d={`M${x} -70V48`} stroke={AZUL} strokeWidth="4" />
          <rect x={x - 6} y="45" width="12" height="30" rx="2" fill="#8aa3b3" {...fina} />
        </g>
      ))}
      <Compresor id={id} />
      <Filtro id={id} />
      <Conexion id={id} />
      <Manguera id={id} />
    </>
  );
});

interface Props {
  /** Prefijo de los degradados, por si hay más de uno en la página. */
  id: string;
  x: number;
  /** De 0 a 1. */
  nivel: number;
  alto: boolean;
  halladas: string[];
  alt: string;
  className?: string;
}

export default function Aire({ id, x, nivel, alto, halladas, alt, className = "" }: Props) {
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className={`block h-auto w-full overflow-visible ${className}`} role="img" aria-label={alt}>
      <Red id={id} />
      {Object.entries(PUNTOS).map(([punto, p]) => p.arcos > 0 && <Arcos key={punto} en={p.en} cuantos={p.arcos} hacia={p.hacia} ve={halladas.includes(punto)} />)}
      {Object.entries(PUNTOS).map(([punto, { en, arcos }]) => {
        const fuga = arcos > 0 && halladas.includes(punto);
        return (
          <g key={punto} transform={`translate(${en[0]} ${en[1]})`}>
            <circle r="10" fill={fuga ? AMBAR : "#fff"} fillOpacity={fuga ? 1 : 0.7} stroke={AZUL} strokeWidth="7" />
            <circle r="10" fill="none" stroke="#fff" strokeWidth="3.6" />
          </g>
        );
      })}
      <g transform={`translate(${r1(aPantalla(x) + 8)} ${r1(boca(x))}) rotate(-13)`}>
        <Detector id={`${id}-det`} nivel={nivel} alto={alto} />
      </g>
    </svg>
  );
}
