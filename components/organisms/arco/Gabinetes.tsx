import type { ReactNode } from "react";
import type { ClaveTablero } from "@/types/servicio";
import css from "./arco.module.css";
import { AZUL, COBRE, HUECO, ROJO, r1 } from "./piezas";

/**
 * Los cinco tableros. Cerrados, en la fila de botones; abiertos y grandes,
 * junto a la persona. Sin marcas. No van a escala entre ellos.
 */

const L = { stroke: AZUL, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const fina = { ...L, strokeWidth: 1.6 } as const;
const [LAMINA, CLARA, SOMBRA] = ["#d3dfe7", "#eef4f8", "#a9bcc9"];

type Caja = [x: number, y: number, w: number, h: number];

/** Lámina de frente, con su canto derecho y un poco de luz a la izquierda. */
function Mueble({ c: [x, y, w, h], canto = 9, zoclo = true }: { c: Caja; canto?: number; zoclo?: boolean }) {
  return (
    <>
      <path d={`M${x + w} ${y}l${canto} ${canto * 0.7}V${y + h}h${-canto}Z`} fill={SOMBRA} {...L} />
      <rect x={x} y={y} width={w} height={h} fill={LAMINA} {...L} />
      <path d={`M${x + 4} ${y + 5}V${y + h - 5}`} stroke={CLARA} strokeWidth="4" />
      {zoclo && <rect x={x} y={y + h - 10} width={w} height="10" fill={AZUL} />}
    </>
  );
}

const Rejilla = ({ x, y, w, n = 4 }: { x: number; y: number; w: number; n?: number }) => (
  <path d={Array.from({ length: n }, (_, i) => `M${x} ${y + i * 6}h${w}`).join("")} stroke={AZUL} strokeWidth="2" strokeLinecap="round" opacity=".55" />
);

/** Interruptor en caja moldeada, con su palanca arriba. */
function Interruptor({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const [px, pw] = [x + w * 0.3, w * 0.4];
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#33505f" {...L} strokeWidth="2" />
      <path d={`M${x + 3.5} ${y + 4}V${y + h - 4}`} stroke="#6f8d9c" strokeWidth="2.4" strokeLinecap="round" />
      <rect x={r1(px)} y={r1(y + h * 0.24)} width={r1(pw)} height={r1(h * 0.52)} rx="2" fill="#12293a" />
      <rect x={r1(px + 2)} y={r1(y + h * 0.24 + 2)} width={r1(pw - 4)} height={r1(h * 0.24)} rx="1.6" fill="#fc9f01" />
    </>
  );
}

/** El triángulo de riesgo eléctrico: es todo lo que dice la puerta. */
const Aviso = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 -9L10 8H-10Z" fill="#ffd23f" stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M1.6 -4L-2.4 2H.6L-1 6L3.4 .4H.4Z" fill={AZUL} />
  </g>
);

const CERRADOS: Record<ClaveTablero, ReactNode> = {
  principal: (
    <>
      <Mueble c={[52, 8, 96, 102]} />
      <path d="M52 44H148M52 82H148" {...fina} />
      <Rejilla x={64} y={17} w={72} n={4} />
      <rect x="78" y="50" width="44" height="26" rx="2" fill="#33505f" {...fina} />
      <rect x="94" y="54" width="12" height="18" rx="1.6" fill="#fc9f01" />
      <Aviso x={134} y={63} k={0.8} />
      <Aviso x={66} y={63} k={0.8} />
    </>
  ),
  distribucion: (
    <>
      <Mueble c={[66, 14, 66, 96]} />
      <rect x="74" y="24" width="50" height="68" fill={CLARA} {...fina} />
      <path d="M117 52V64" stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
      <Aviso x={95} y={47} k={1.15} />
    </>
  ),
  motores: (
    <>
      <Mueble c={[28, 8, 144, 102]} />
      <path d="M64 8V100M100 8V100M136 8V100M28 20H172" {...fina} />
      {[46, 82, 118, 154].map((cx, c) => (
        <g key={cx}>
          <path d={(c % 2 ? [46, 72] : [40, 60, 80]).map((y) => `M${cx - 18} ${y}h36`).join("")} {...fina} />
          {(c % 2 ? [33, 59, 86] : [30, 50, 70, 90]).map((y) => (
            <g key={y}>
              <rect x={cx + 5} y={y - 4} width="7" height="8" rx="1" fill="#33505f" />
              <circle cx={cx - 10} cy={y} r="2.4" fill="#15803d" />
              <circle cx={cx - 3} cy={y} r="2.4" fill={ROJO} />
            </g>
          ))}
        </g>
      ))}
    </>
  ),
  contactos: (
    <>
      <path d="M92 -20V34M104 -20V34" stroke={AZUL} strokeWidth="7" />
      <path d="M92 -20V34M104 -20V34" stroke="#b9cad5" strokeWidth="3.4" />
      <Mueble c={[74, 30, 48, 58]} canto={7} zoclo={false} />
      <rect x="80" y="36" width="36" height="46" fill={CLARA} {...fina} />
      <path d="M111 54V64" stroke={AZUL} strokeWidth="3.4" strokeLinecap="round" />
      <Aviso x={96} y={59} k={0.95} />
    </>
  ),
  transformador: (
    <>
      <Tanque x={34} y={24} k={0.82} />
      <Mueble c={[120, 26, 50, 84]} />
      <rect x="127" y="36" width="36" height="58" fill={CLARA} {...fina} />
      <Aviso x={145} y={62} k={0.95} />
    </>
  ),
};

/** Tanque con aletas y sus tres boquillas. Mide unos 100 de ancho y 105 de alto. */
function Tanque({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[24, 50, 76].map((bx) => (
        <g key={bx}>
          <path d={`M${bx} -20V0`} stroke={AZUL} strokeWidth="5" />
          <path d={`M${bx - 6} 2H${bx + 6}M${bx - 7.4} -5H${bx + 7.4}M${bx - 6} -12H${bx + 6}`} stroke="#9a5b3a" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      <rect x="4" y="4" width="92" height="101" rx="3" fill="#8fb0c4" {...L} />
      <rect x="0" y="4" width="100" height="10" rx="2" fill="#b7cedb" {...L} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={10 + i * 10.4} y="24" width="6.6" height="68" rx="3" fill={i % 2 ? "#6d93ab" : "#7ea3b9"} stroke={AZUL} strokeWidth="1.5" />
      ))}
    </g>
  );
}

/** Hasta dónde baja el cable que los une. Al de contactos llega por sus tubos. */
const TECHO: Record<ClaveTablero, number> = { principal: 8, distribucion: 14, motores: 8, contactos: -20, transformador: 0 };

/** Cerrado y chico: por fuera no se sabe con qué se abre. */
export function Cerrado({ id, cable = false, caja = "0 0 200 110", className }: { id: ClaveTablero; cable?: boolean; caja?: string; className?: string }) {
  return (
    <svg viewBox={caja} className={className} aria-hidden="true">
      {cable && <path d={`M100 -20V${TECHO[id]}`} stroke={AZUL} strokeWidth="5" />}
      {CERRADOS[id]}
    </svg>
  );
}

/* ---------- abiertos, junto a la persona ---------- */

/** Mueble con el interior a la vista y la puerta abierta hacia la izquierda. */
function Abierto({ c: [x, y, w, h], puerta, children }: { c: Caja; puerta: number; children: ReactNode }) {
  const [ix, iy, iw, ih] = [x + 9, y + 11, w - 18, h - 30];
  return (
    <>
      <Mueble c={[x, y, w, h]} />
      <rect x={ix} y={iy} width={iw} height={ih} fill={HUECO} {...L} />
      <path d={`M${ix + 2} ${iy + ih - 3}V${iy + 3}H${ix + iw - 3}`} stroke="#0a1f2d" strokeWidth="5" fill="none" />
      {children}
      <g className={css.puerta} style={{ transformOrigin: `${ix}px ${iy}px` }}>
        <path d={`M${ix} ${iy}L${ix - puerta} ${iy + 12}V${iy + ih + 14}L${ix} ${iy + ih}Z`} fill={CLARA} {...L} />
        <path d={`M${ix - 5} ${iy + 9}L${ix - puerta + 6} ${iy + 19}V${iy + ih + 3}L${ix - 5} ${iy + ih - 7}Z`} fill="none" stroke={SOMBRA} strokeWidth="2" />
        <path d={`M${ix - puerta + 8} ${iy + ih * 0.5}v26`} stroke={AZUL} strokeWidth="4.4" strokeLinecap="round" />
      </g>
    </>
  );
}

const barras = (xs: number[], y0: number, y1: number, grueso = 9) => (
  <>
    <path d={xs.map((x) => `M${x} ${y0}V${y1}`).join("")} stroke="#5b2f12" strokeWidth={grueso + 3} />
    <path d={xs.map((x) => `M${x} ${y0}V${y1}`).join("")} stroke={COBRE} strokeWidth={grueso} />
    <path d={xs.map((x) => `M${x - grueso / 4} ${y0 + 2}V${y1 - 2}`).join("")} stroke="#f0b487" strokeWidth="2" />
  </>
);

const cables = (xs: number[], y0: number, y1: number) => (
  <>
    <path d={xs.map((x, i) => `M${x} ${y0}C${x} ${y0 + 26} ${x + (i % 2 ? 7 : -7)} ${y1 - 26} ${x} ${y1}`).join("")} fill="none" stroke="#06151f" strokeWidth="8" strokeLinecap="round" />
    <path d={xs.map((x, i) => `M${x - 1.6} ${y0 + 2}C${x - 1.6} ${y0 + 26} ${x + (i % 2 ? 5 : -9)} ${y1 - 26} ${x - 1.6} ${y1 - 2}`).join("")} fill="none" stroke="#4d6a7a" strokeWidth="2" strokeLinecap="round" />
  </>
);

/** Del piso (y = 412) hacia arriba; su orilla derecha queda en x = 200. */
export default function Gabinete({ id, cerrado = false }: { id: ClaveTablero; cerrado?: boolean }) {
  if (id === "principal")
    return (
      <Abierto c={[52, 84, 139, 328]} puerta={38}>
        {barras([88, 121, 154], 100, 196)}
        <path d="M66 118H177" stroke="#c3d2dc" strokeWidth="6" />
        <Interruptor x={72} y={184} w={98} h={104} />
        <path d="M80 176h16M113 176h16M146 176h16M80 296h16M113 296h16M146 296h16" stroke="#c3d2dc" strokeWidth="6" strokeLinecap="round" />
        {cables([88, 121, 154], 302, 388)}
      </Abierto>
    );
  if (id === "distribucion")
    return (
      <Abierto c={[62, 92, 129, 320]} puerta={36}>
        {barras([116, 127, 138], 106, 372, 5)}
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <Interruptor x={78} y={122 + i * 34} w={32} h={26} />
            <Interruptor x={144} y={122 + i * 34} w={32} h={26} />
          </g>
        ))}
      </Abierto>
    );
  if (id === "contactos")
    return (
      <>
        <path d="M118 60V178M138 60V178" stroke={AZUL} strokeWidth="11" />
        <path d="M118 60V178M138 60V178" stroke="#b9cad5" strokeWidth="6.4" />
        <Abierto c={[74, 172, 117, 158]} puerta={44}>
          {barras([130, 140], 186, 296, 4)}
          {Array.from({ length: 4 }, (_, i) => (
            <g key={i}>
              <Interruptor x={90} y={194 + i * 25} w={32} h={19} />
              <Interruptor x={147} y={194 + i * 25} w={30} h={19} />
            </g>
          ))}
        </Abierto>
        {/* el zoclo lo tapa la pared: es una caja de pared */}
        <rect x="75.2" y="320" width="114.6" height="9" fill={LAMINA} />
      </>
    );
  if (id === "motores")
    return (
      <>
        <Mueble c={[14, 84, 177, 328]} />
        <path d="M102 84V402M14 102H191M14 182H102M14 262H102M14 332H102" {...L} strokeWidth="2" />
        {[142, 222, 297, 366].map((y) => (
          <g key={y}>
            <rect x="70" y={y - 14} width="18" height="28" rx="2" fill="#33505f" {...fina} />
            <rect x="75.6" y={y - 10} width="7" height="12" rx="1.4" fill="#fc9f01" />
            <circle cx="34" cy={y - 7} r="5" fill="#15803d" stroke={AZUL} strokeWidth="1.6" />
            <circle cx="50" cy={y - 7} r="5" fill={ROJO} stroke={AZUL} strokeWidth="1.6" />
            <rect x="27" y={y + 6} width="30" height="7" rx="1.4" fill="#fff" stroke={AZUL} strokeWidth="1.2" />
          </g>
        ))}
        {/* el cubículo abierto */}
        <rect x="110" y="112" width="74" height="150" fill={HUECO} {...L} />
        <Interruptor x={122} y={124} w={50} h={46} />
        <rect x="124" y="194" width="46" height="34" rx="3" fill="#c3d2dc" {...fina} />
        <path d="M130 204h34M130 212h34" stroke={AZUL} strokeWidth="3" strokeDasharray="4 5" />
        {cables([134, 147, 160], 172, 192)}
        {cables([134, 147, 160], 230, 258)}
        <g className={css.puerta} style={{ transformOrigin: "110px 112px" }}>
          <path d="M110 112L84 121V273L110 262Z" fill={CLARA} {...L} />
          <path d="M91 186v22" stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
        </g>
        <path d="M102 270H191M102 332H191" {...L} strokeWidth="2" />
        {[301, 366].map((y) => (
          <g key={y}>
            <rect x="160" y={y - 14} width="18" height="28" rx="2" fill="#33505f" {...fina} />
            <rect x="165.6" y={y - 10} width="7" height="12" rx="1.4" fill="#fc9f01" />
            <circle cx="122" cy={y} r="5" fill="#15803d" stroke={AZUL} strokeWidth="1.6" />
            <circle cx="138" cy={y} r="5" fill={ROJO} stroke={AZUL} strokeWidth="1.6" />
          </g>
        ))}
      </>
    );
  return (
    <>
      <Tanque x={-8} y={212} k={1.9} />
      {cerrado ? (
        <>
          <Mueble c={[84, 104, 107, 308]} />
          <g className={css.cierra} style={{ transformOrigin: "93px 116px" }}>
            <rect x="93" y="116" width="89" height="270" fill={CLARA} {...L} />
            <Rejilla x={108} y={132} w={59} />
            <Aviso x={137} y={186} k={1.9} />
            <path d="M166 232h12v40h-12z" fill="#7f96a4" {...L} strokeWidth="2" />
          </g>
        </>
      ) : (
        <Abierto c={[84, 104, 107, 308]} puerta={34}>
          {barras([112, 137, 162], 118, 214, 8)}
          <Interruptor x={100} y={204} w={75} h={84} />
          {cables([112, 137, 162], 292, 386)}
        </Abierto>
      )}
    </>
  );
}
