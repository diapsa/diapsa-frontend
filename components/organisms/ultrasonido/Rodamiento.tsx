import { memo, type CSSProperties } from "react";
import { ACERO, AMBAR, AZUL, Brazo, CLARA, Dedos, Detector, GOMA, HULE, L, Metal, NEGRA, OSCURO, PINTADO, SOMBRA, Tubo, fina, r1 } from "./piezas";
import css from "./ultrasonido.module.css";

/**
 * El rodamiento de un motor, en corte y de frente, con la engrasadora en la
 * grasera y el detector tocando la carcasa. Con cada disparo baja la palanca,
 * entra una porción por su canal y la grasa se reparte. La guarda del cople
 * sigue puesta: ni la manguera ni el detector pasan por ella.
 */

export const ANCHO = 720;
export const ALTO = 392;
const [CX, CY] = [204, 214];
/** Carcasa, pista de afuera, camino de las bolas, bola, pista de adentro y flecha. */
const R = { carcasa: 136, externa: 106, pista: 90, paso: 74, bola: 15.4, interna: 58, flecha: 40 };
const BOLAS = 8;
const RAD = Math.PI / 180;
const polar = (r: number, g: number): [number, number] => [r1(r * Math.cos(g * RAD)), r1(r * Math.sin(g * RAD))];
const aro = (r: number) => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;

/** Cuánto camino llena la grasa después de cada disparo, de cada lado, en centésimas. */
const LLENO = [16, 46, 76, 100, 100, 100];
/** Media vuelta desde arriba, por la derecha y por la izquierda. */
const MEDIAS = [1, -1].map((l) => `M${-l} ${-R.paso}A${R.paso} ${R.paso} 0 0 ${l > 0 ? 1 : 0} ${-l} ${R.paso}`);
/** Donde se talla en seco. */
const CHISPAS: [number, number][] = [
  [68, 90],
  [112, 90],
  [158, 90],
  [22, 90],
  [-24, 58],
  [204, 58],
  [90, 58],
];

/** Abajo van las patas; a la derecha, la cara lisa donde se apoya el detector. */
const sinAleta = (i: number) => (i > 7 && i < 17) || i < 3 || i > 46;

const Chispa = ({ g, r, k }: { g: number; r: number; k: number }) => {
  const [x, y] = polar(r, g);
  return (
    <g transform={`translate(${x} ${y})`} className={css.chispa} style={{ "--k": k } as CSSProperties}>
      <path d="M0 -10L2.4 -3.5 9 -5 4.2 0 9 5 2.4 3.5 0 10 -2.4 3.5 -9 5 -4.2 0 -9 -5 -2.4 -3.5Z" fill="#fff" stroke="#c2410c" strokeWidth="2.6" strokeLinejoin="round" />
    </g>
  );
};

const Motor = memo(function Motor({ id }: { id: string }) {
  return (
    <>
      {/* el piso, la base y la guarda del cople, que se queda en su lugar */}
      <path d={`M0 356H${ANCHO}V${ALTO}H0Z`} fill="#c9dae6" />
      <path d={`M0 356H${ANCHO}`} stroke={AZUL} strokeWidth="2" opacity=".35" />
      <g transform="translate(16 0)">
        <path d="M12 356V262Q12 206 60 206H120V356Z" fill="#ffd23f" {...L} />
        <path d="M24 350V264Q24 219 62 219H100" fill="none" stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" />
        <path d={[0, 1, 2, 3, 4].flatMap((f) => [0, 1].map((c) => `M${26 + c * 18} ${252 + f * 19}h9`)).join("")} stroke={AZUL} strokeWidth="6.4" strokeLinecap="round" opacity=".78" />
        <path d="M4 350H34V360H4Z" fill={SOMBRA} {...fina} />
      </g>
      {/* patas del motor */}
      <path d={`M${CX - 122} 356L${CX - 96} 298H${CX + 96}L${CX + 122} 356Z`} fill={`url(#${id}-pintado)`} {...L} />
      <path d={`M${CX - 132} 352H${CX - 58}V364H${CX - 132}ZM${CX + 58} 352H${CX + 132}V364H${CX + 58}Z`} fill={GOMA} {...L} />
      <path d={`M${CX - 106} 345H${CX - 92}V352H${CX - 106}ZM${CX + 92} 345H${CX + 106}V352H${CX + 92}Z`} fill={SOMBRA} {...fina} />
      <g transform={`translate(${CX} ${CY})`}>
        {/* aletas y carcasa */}
        <path d={Array.from({ length: 48 }, (_, i) => (sinAleta(i) ? "" : `M${polar(130, i * 7.5).join(" ")}L${polar(147, i * 7.5).join(" ")}`)).join("")} stroke={AZUL} strokeWidth="6.4" strokeLinecap="round" />
        <path d={Array.from({ length: 48 }, (_, i) => (sinAleta(i) ? "" : `M${polar(130, i * 7.5).join(" ")}L${polar(146, i * 7.5).join(" ")}`)).join("")} stroke="#7ba6c0" strokeWidth="2.6" strokeLinecap="round" />
        <circle r={R.carcasa} fill={`url(#${id}-pintado)`} {...L} />
        {/* el corte: aquí el metal va rayado */}
        <circle r="122" fill="#dfeaf1" {...L} strokeWidth="2" />
        <g clipPath={`url(#${id}-corte)`}>
          <path d={Array.from({ length: 34 }, (_, i) => `M${-250 + i * 13} 130L${-120 + i * 13} -130`).join("")} stroke="#8fb0c4" strokeWidth="2" />
        </g>
        {[45, 135, 225, 315].map((g) => {
          const [x, y] = polar(129, g);
          return <circle key={g} cx={x} cy={y} r="5.4" fill={CLARA} {...fina} />;
        })}
        {/* pista de afuera y hueco de las bolas */}
        <circle r={R.externa} fill={`url(#${id}-acero)`} {...L} />
        <circle r={R.pista} fill="#143a50" {...L} strokeWidth="2" />
      </g>
    </>
  );
});

interface Props {
  /** Prefijo de los degradados, por si hay más de uno en la página. */
  id: string;
  disparos: number;
  /** Decibeles, y los de este rodamiento cuando está bien. */
  nivel: number;
  normal: number;
  /** El que ya no se arregla con grasa. */
  danado: boolean;
  /** Ya se sabe que está dañado: se dibuja el golpe en la pista. */
  revela: boolean;
  /** Mientras entra el disparo. */
  aprieta: boolean;
  alto: boolean;
  alt: string;
}

export default function Rodamiento({ id, disparos, nivel, normal, danado, revela, aprieta, alto, alt }: Props) {
  const lleno = danado ? [52, 78, 100][disparos] : LLENO[disparos];
  const pasado = !danado && disparos > 4;
  const roce = Math.max(0, Math.min(1, (nivel - normal - 1) / (danado ? 16 : 8)));
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="block h-auto w-full" role="img" aria-label={alt} data-aprieta={aprieta || undefined}>
      <defs>
        <Metal id={`${id}-acero`} de={ACERO} />
        <Metal id={`${id}-pintado`} de={PINTADO} />
        <Metal id={`${id}-hule`} de={HULE} y />
        <radialGradient id={`${id}-bola`} cx=".34" cy=".28" r=".85">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".42" stopColor="#d3e2eb" />
          <stop offset="1" stopColor="#557f99" />
        </radialGradient>
        <clipPath id={`${id}-corte`}>
          <path d={`${aro(121)}${aro(R.externa)}`} clipRule="evenodd" />
        </clipPath>
      </defs>
      <Motor id={id} />
      <g transform={`translate(${CX} ${CY})`}>
        {/* la grasa entra por arriba y corre por los dos lados */}
        {MEDIAS.map((d) => (
          <path key={d} d={d} pathLength="100" className={css.grasa} fill="none" stroke={AMBAR} strokeWidth={R.pista - R.interna - 2} strokeDasharray={`${lleno} 101`} />
        ))}
        {MEDIAS.map((d) => (
          <path key={d} d={d} pathLength="100" className={css.grasa} fill="none" stroke="#ffd68c" strokeWidth="5" strokeDasharray={`${Math.max(0, lleno - 6)} 107`} transform="scale(1.13)" opacity=".8" />
        ))}
        {/* jaula y bolas: ruedan un lugar con cada disparo */}
        <g className={css.rueda} style={{ transform: `rotate(${disparos * 45}deg)` }}>
          <circle r={R.paso} fill="none" stroke={AZUL} strokeWidth="9" />
          <circle r={R.paso} fill="none" stroke="#c9a25a" strokeWidth="5" />
          {Array.from({ length: BOLAS }, (_, i) => {
            const [x, y] = polar(R.paso, i * 45 + 22.5);
            return (
              /* la luz no gira con la bola */
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle r={R.bola} fill={`url(#${id}-bola)`} className={css.rueda} style={{ transform: `rotate(${disparos * -45}deg)` }} {...L} strokeWidth="2.2" />
              </g>
            );
          })}
          {danado && revela && (
            /* la bola golpeada */
            <g transform={`translate(${polar(R.paso, 22.5 + 45 * 7).join(" ")})`}>
              <path d="M-8 -1L-3 -8 3 -3 9 -6 7 3 1 8 -4 4Z" fill={OSCURO} />
              <path d="M-5 -1L-2 -4 2 0" fill="none" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
        </g>
        {/* pista de adentro y flecha con su cuña */}
        <circle r={R.interna} fill={`url(#${id}-acero)`} {...L} />
        <circle r={R.flecha} fill={`url(#${id}-acero)`} {...L} />
        <path d="M-7 -40V-28H7V-40Z" fill={OSCURO} {...fina} />
        <circle r="4" fill={AZUL} />
        {danado && revela && (
          /* el desconchado de la pista, abajo, donde carga */
          <path d="M-20 88L-14 97 -5 93 2 101 9 94 17 98 21 87Q0 92 -20 88Z" fill={OSCURO} stroke="#c2410c" strokeWidth="2.8" strokeLinejoin="round" />
        )}
        {CHISPAS.map(([g, r], i) => (
          <Chispa key={i} g={danado && i < 2 ? g + (i ? 8 : -8) : g} r={r} k={r1(Math.max(0, Math.min(1, roce * 1.5 - i * 0.1)))} />
        ))}
      </g>
      {/* la grasa de más se sale por el sello */}
      <g className={css.sale} opacity={pasado ? 1 : 0} fill={AMBAR} {...fina}>
        <path
          d={`M${CX - 30} ${CY + 84}C${CX - 38} ${CY + 104} ${CX - 24} ${CY + 112} ${CX - 22} ${CY + 126}C${CX - 21} ${CY + 140} ${CX - 8} ${CY + 141} ${CX - 7} ${CY + 127}C${CX - 6} ${CY + 116} ${CX + 2} ${CY + 116} ${CX + 4} ${CY + 130}C${CX + 5} ${CY + 152} ${CX + 20} ${CY + 152} ${CX + 21} ${CY + 131}C${CX + 22} ${CY + 112} ${CX + 38} ${CY + 104} ${CX + 30} ${CY + 84}Q${CX} ${CY + 96} ${CX - 30} ${CY + 84}Z`}
        />
        <path d={`M${CX - 16} ${CY + 98}C${CX - 16} ${CY + 108} ${CX - 14} ${CY + 114} ${CX - 13} ${CY + 122}M${CX + 12} ${CY + 100}V${CY + 124}`} fill="none" stroke="#ffe3b3" strokeWidth="3.4" />
      </g>
      {/* el canal de la grasera, abierto en el corte */}
      <path d={`M${CX - 6} ${CY - 137}V${CY - 88}H${CX + 6}V${CY - 137}Z`} fill={AMBAR} {...L} strokeWidth="2" />
      <circle cx={CX} cy={CY - 132} r="5" className={css.porcion} fill="#ffe3b3" stroke="#a45f00" strokeWidth="1.6" />

      {/* la engrasadora: tubo, cabeza, manguera y palanca, con su mano */}
      <Tubo d={`M170 36H186Q${CX} 36 ${CX} 50V62`} w={8} tono={NEGRA} />
      <path d={`M${CX - 8} 62H${CX + 8}V74H${CX - 8}Z`} fill={`url(#${id}-acero)`} {...L} strokeWidth="2.1" />
      <path d={`M${CX - 6} 74H${CX + 6}L${CX + 9} 80H${CX - 9}Z`} fill={SOMBRA} {...fina} />
      <g transform="translate(24 0)">
        <g transform="translate(40 62) rotate(28)">
          <Brazo id={`${id}-b`} />
        </g>
        <path d="M-10 24H122V50H-10Z" fill={`url(#${id}-hule)`} {...L} />
        <path d="M18 24V50M100 24V50" stroke={AZUL} strokeWidth="4" />
        <path d="M122 20H150Q156 20 156 26V46Q156 54 148 54H122Z" fill={`url(#${id}-acero)`} {...L} />
        <g className={css.palanca} style={{ transformOrigin: "142px 50px" }}>
          <path d="M142 50L6 82" stroke={AZUL} strokeWidth="13" strokeLinecap="round" />
          <path d="M142 50L6 82" stroke="#c3d5e0" strokeWidth="7.6" strokeLinecap="round" />
          <path d="M138 49L60 67" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="142" cy="50" r="6.4" fill={CLARA} {...L} strokeWidth="2.1" />
          <g transform="translate(40 74) rotate(-13)">
            <Dedos pulgar={false} />
          </g>
        </g>
      </g>

      {/* el detector toca la carcasa, por fuera de la guarda */}
      <g transform={`translate(${CX + 133} ${CY + 34}) rotate(-64)`}>
        <Detector id={`${id}-det`} punta="sonda" nivel={nivel / 60} alto={alto} />
      </g>
    </svg>
  );
}
