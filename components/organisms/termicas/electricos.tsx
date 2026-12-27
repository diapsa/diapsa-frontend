import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista } from "../balanceo/solidos";
import { Bloque, Brasa, OJO, PISO, Raya, Tubo, alFondo, color, contorno, parado, type Capa, type Cuadro } from "./trazos";

/** Tablero, transformador y centro de datos, en acero y como los ve la cámara. */

const l = vista(OJO);

/** Rectángulo sobre la pared que da al frente (x fijo). */
const pared = (x: number, [y0, y1]: [number, number], [z0, z1]: [number, number]) => l.linea([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], true);

/* ---------- tablero ---------- */

/** La ventana infrarroja de la puerta: la cámara ve por ella las tres fases. */
export const CUADRO_TABLERO: Cuadro = { c: [-0.07, 0.6, -0.37], u: [0, 0, 0.68], v: [0, 0.68, 0] };

export function Tablero({ c }: { c: Capa }) {
  const { c: m, u, v } = CUADRO_TABLERO;
  const [zv0, zv1] = [m[2] - u[2], m[2] + u[2]];
  const [yv0, yv1] = [m[1] - v[1], m[1] + v[1]];
  const barras = [-0.42, 0, 0.42].map((d) => m[2] + d - 0.07);
  const union = 0.6;
  const recorte = `${c.id}${c.termica ? "t" : "a"}ventana`;
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[0.04, 0.96]} y={[PISO, PISO + 0.14]} z={[-1.16, 1.96]} />
      <Bloque c={c} l={l} t={ACERO} x={[0, 1]} y={[PISO + 0.14, 1.72]} z={[-1.2, 0.46]} luz={0.08} />
      <Bloque c={c} l={l} t={ACERO} x={[0, 1]} y={[PISO + 0.14, 1.72]} z={[0.46, 2]} luz={0.08} />
      <Raya c={c} d={pared(0, [PISO + 0.28, 1.58], [-1.08, 0.34]) + pared(0, [0.32, 1.58], [0.58, 1.88]) + pared(0, [PISO + 0.28, 0.18], [0.58, 1.88])} />
      {/* rejillas, medidor, luces y manijas */}
      <Raya c={c} ancho={2.4} d={Array.from({ length: 6 }, (_, i) => l.linea([[0, -1.18 + i * 0.09, 0.9], [0, -1.18 + i * 0.09, 1.56]]) + l.linea([[0, -1.18 + i * 0.09, -0.7], [0, -1.18 + i * 0.09, -0.04]])).join("")} />
      <Raya c={c} relleno={tono(MARINO, 0.12)} d={pared(0, [1.06, 1.38], [0.78, 1.3])} />
      <Raya c={c} ancho={2} luz={0.8} d={l.linea([[0, 1.16, 0.86], [0, 1.22, 0.96], [0, 1.18, 1.06], [0, 1.29, 1.2]])} />
      {[1.46, 1.6, 1.74].map((z) => (
        <Raya key={z} c={c} relleno={tono(HIERRO, 0.9)} d={l.linea(Array.from({ length: 16 }, (_, k) => [0, 1.22 + 0.045 * Math.sin((k * Math.PI) / 8), z + 0.045 * Math.cos((k * Math.PI) / 8)] as P3), true)} />
      ))}
      <Bloque c={c} l={l} t={MARINO} x={[-0.05, 0]} y={[0.72, 0.98]} z={[0.64, 0.7]} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.05, 0]} y={[-0.36, -0.1]} z={[0.64, 0.7]} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.05, 0]} y={[-0.52, -0.26]} z={[0.18, 0.24]} />
      {/* ventana infrarroja: marco atornillado y, detrás, las barras */}
      <Bloque c={c} l={l} t={MARINO} x={[-0.07, 0]} y={[yv0 - 0.1, yv1 + 0.1]} z={[zv0 - 0.1, zv1 + 0.1]} luz={-0.1} />
      <clipPath id={recorte}>
        <path d={contorno(l, CUADRO_TABLERO)} />
      </clipPath>
      <path d={contorno(l, CUADRO_TABLERO)} fill={c.termica ? color(0.12) : tono(MARINO, 0.02)} stroke={AZUL} />
      <g clipPath={`url(#${recorte})`}>
        <Bloque c={c} l={l} t={MARINO} q={0.17} x={[0.5, 0.56]} y={[-0.4, 1.7]} z={[-1.2, 0.6]} luz={-0.45} />
        <Bloque c={c} l={l} t={MARINO} q={0.24} x={[0.24, 0.44]} y={[-0.26, 0.12]} z={[-1.1, 0.4]} luz={-0.1} />
        {barras.map((z, i) => (
          <g key={z}>
            <Bloque c={c} l={l} t={HIERRO} q={i === 1 ? 0.62 : 0.4} x={[0.2, 0.26]} y={[0.02, 1.5]} z={[z - 0.09, z + 0.09]} />
            <Bloque c={c} l={l} t={ACERO} q={i === 1 ? 0.86 : 0.44} x={[0.12, 0.2]} y={[union - 0.16, union + 0.2]} z={[z - 0.12, z + 0.12]} />
            {/* el calor nace en la conexión y corre por su barra, no por el aire */}
            {i === 1 && c.termica && (
              <>
                <clipPath id={`${c.id}barra`}>
                  <path d={pared(0.2, [0.02, 1.5], [z - 0.09, z + 0.09]) + pared(0.12, [union - 0.16, union + 0.2], [z - 0.12, z + 0.12])} />
                </clipPath>
                <g clipPath={`url(#${c.id}barra)`}>
                  <Brasa c={c} id="tb" en={l.xy([0.14, union + 0.02, z])} rx={46} ry={84} />
                </g>
              </>
            )}
            {[0.1, -0.06].map((y) => (
              <Raya key={y} c={c} q={i === 1 ? 0.9 : 0.36} relleno={AZUL} d={l.linea(Array.from({ length: 12 }, (_, k) => [0.12, union + y + 0.036 * Math.sin((k * Math.PI) / 6), z + 0.036 * Math.cos((k * Math.PI) / 6)] as P3), true)} />
            ))}
          </g>
        ))}
        {!c.termica && <path d={l.linea([[-0.07, yv0, zv0 + 0.1], [-0.07, yv1, zv0 + 0.62], [-0.07, yv1, zv0 + 0.86], [-0.07, yv0, zv0 + 0.34]], true)} fill="#fff" opacity=".13" />}
      </g>
      <Raya
        c={c}
        relleno={tono(HIERRO, 0.8)}
        d={[yv0 - 0.05, yv1 + 0.05].flatMap((y) => [zv0 - 0.05, m[2], zv1 + 0.05].map((z) => l.linea(Array.from({ length: 10 }, (_, k) => [-0.07, y + 0.026 * Math.sin((k * Math.PI) / 5), z + 0.026 * Math.cos((k * Math.PI) / 5)] as P3), true))).join("")}
      />
      {/* ducto de cables hacia arriba */}
      <Bloque c={c} l={l} t={ACERO} x={[0.3, 0.7]} y={[1.72, 1.98]} z={[1, 1.5]} />
    </>
  );
}

/* ---------- transformador ---------- */

export const CUADRO_TRANSFORMADOR: Cuadro = { c: [0.12, 0.98, 0.24], u: [0, 0, 0.96], v: [0, 0.62, 0] };

/** Boquilla de porcelana con su conector: la conexión que se afloja y se calienta. */
function Boquilla({ c, id, en: [x, y, z], caliente }: { c: Capa; id: string; en: P3; caliente: boolean }) {
  const p = parado(OJO, [x, y, z]);
  const n = 5;
  return (
    <>
      <Tubo c={c} id={`${id}0`} l={p} t={MARINO} q={0.3} r={0.17} de={0} a={0.09} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <Tubo c={c} id={`${id}c${i}`} l={p} t={HIERRO} q={caliente ? 0.3 + i * 0.06 : 0.28} r={0.085} de={0.09 + i * 0.11} a={0.15 + i * 0.11} cara={false} grueso={0.8} />
          <Tubo c={c} id={`${id}f${i}`} l={p} t={HIERRO} q={caliente ? 0.34 + i * 0.07 : 0.3} r={0.155 - i * 0.008} r2={0.085} de={0.13 + i * 0.11} a={0.2 + i * 0.11} grueso={0.8} />
        </g>
      ))}
      <Tubo c={c} id={`${id}t`} l={p} t={ACERO} q={caliente ? 0.86 : 0.38} r={0.05} de={0.64} a={0.86} />
      <Bloque c={c} l={vista(OJO, [x, y, z])} t={ACERO} q={caliente ? 0.94 : 0.4} x={[-0.07, 0.07]} y={[0.72, 0.85]} z={[-0.1, 0.1]} />
    </>
  );
}

export function Transformador({ c }: { c: Capa }) {
  const zs = [-0.38, 0.24, 0.86];
  const [tx, ty] = [0.34, 0.36];
  const fria = `${c.id}${c.termica ? "t" : "a"}boquilla`;
  const radiador = `${c.id}radiador`;
  /** Repite algo ya dibujado en `de`, en otro punto a lo ancho. */
  const corrida = (z: number, de = zs[0]) => {
    const [[x0, y0], [x1, y1]] = [l.xy([0, 0, de]), l.xy([0, 0, z])];
    return `translate(${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)})`;
  };
  const cable = (z: number) => {
    const [x0, y0] = l.xy([tx, ty + 0.8, z]);
    return `M${x0} ${y0}C${x0 + 6} ${y0 - 52} ${x0 + 46} ${y0 - 74} ${x0 + 92} ${y0 - 82}`;
  };
  return (
    <>
      {[-0.5, 1.2].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[-0.1, 1.1]} y={[PISO, PISO + 0.16]} z={[z - 0.14, z + 0.14]} />
      ))}
      <Bloque c={c} l={l} t={ACERO} q={0.34} x={[0, 1.05]} y={[PISO + 0.16, 0.26]} z={[-0.95, 1.55]} luz={0.02} />
      {/* radiadores: quedan fuera del cuadro */}
      {!c.termica && [-0.6, 0.3, 1.2].map((z0, i) => i ? <use key={z0} href={`#${radiador}`} transform={corrida(z0, -0.6)} /> : (
        <g key={z0} id={radiador}>
          <Bloque c={c} l={l} t={MARINO} q={0.36} x={[-0.12, 0]} y={[-0.02, 0.08]} z={[z0 - 0.28, z0 + 0.28]} />
          {Array.from({ length: 6 }, (_, i) => z0 - 0.3 + i * 0.12).map((z) => (
            <Bloque key={z} c={c} l={l} t={ACERO} q={0.32} grueso={0.8} x={[-0.36, -0.06]} y={[-1.24, 0]} z={[z, z + 0.05]} />
          ))}
        </g>
      ))}
      <Bloque c={c} l={l} t={ACERO} q={0.36} x={[-0.06, 1.11]} y={[0.26, 0.36]} z={[-1.01, 1.61]} luz={0.06} />
      {/* tanque conservador, al fondo a la derecha */}
      {[0.35, 0.85].map((x) => (
        <Bloque key={x} c={c} l={l} t={MARINO} x={[x - 0.04, x + 0.04]} y={[0.36, 0.7]} z={[1.3, 1.38]} />
      ))}
      <Tubo c={c} id="tr" l={alFondo(OJO, [0.02, 0.92, 1.34])} t={ACERO} q={0.3} r={0.25} de={0} a={1.15} />
      {/* conductores que suben a la línea */}
      <g fill="none" strokeLinecap="round">
        <linearGradient id={`${c.id}${c.termica ? "t" : "a"}cable`} x1="0" x2="1">
          <stop offset=".55" stopColor={c.termica ? color(0.36) : AZUL} />
          <stop offset="1" stopColor={c.termica ? color(0.3) : AZUL} stopOpacity="0" />
        </linearGradient>
        {zs.map((z) => (
          <path key={z} d={cable(z)} stroke={`url(#${c.id}${c.termica ? "t" : "a"}cable)`} strokeWidth="5" />
        ))}
      </g>
      <defs>
        <g id={fria}>
          <Boquilla c={c} id="bq" en={[tx, ty, zs[0]]} caliente={false} />
        </g>
      </defs>
      <use href={`#${fria}`} />
      {c.termica ? <Boquilla c={c} id="bc" en={[tx, ty, zs[1]]} caliente /> : <use href={`#${fria}`} transform={corrida(zs[1])} />}
      <use href={`#${fria}`} transform={corrida(zs[2])} />
      <Brasa c={c} id="tr" en={l.xy([tx, ty + 0.78, zs[1]])} rx={17} ry={19} />
    </>
  );
}

/* ---------- centro de datos ---------- */

export const CUADRO_CENTRO: Cuadro = { c: [0, 0.42, 0.68], u: [0, 0, 0.72], v: [0, 0.8, 0] };

export function CentroDatos({ c }: { c: Capa }) {
  const ancho = 0.66;
  const z0 = -0.72;
  const racks = [0, 1, 2, 3].map((i) => z0 + 0.08 + i * ancho);
  const [y0, y1] = [PISO + 0.1, 1.42];
  const equipos = 11;
  return (
    <>
      <Bloque c={c} l={l} t={MARINO} x={[0.05, 1]} y={[PISO, y0]} z={[-1.6, racks[3] + ancho - 0.02]} />
      {/* UPS con sus baterías */}
      <Bloque c={c} l={l} t={ACERO} q={0.26} x={[0, 1.05]} y={[y0, 0.86]} z={[-1.66, z0]} luz={0.08} />
      <Raya c={c} d={pared(0, [y0 + 0.1, 0.02], [-1.58, z0 - 0.08])} />
      <Raya c={c} ancho={2.2} d={Array.from({ length: 7 }, (_, i) => l.linea([[0, -1.3 + i * 0.09, -1.46], [0, -1.3 + i * 0.09, z0 - 0.2]])).join("")} />
      <Raya c={c} relleno={tono(MARINO, 0.12)} d={pared(0, [0.32, 0.66], [-1.42, -0.98])} />
      <Raya c={c} ancho={2} luz={0.8} d={l.linea([[0, 0.46, -1.34], [0, 0.46, -1.06]]) + l.linea([[0, 0.55, -1.34], [0, 0.55, -1.16]])} />
      {/* racks */}
      {racks.map((z, i) => (
        <g key={z}>
          <Bloque c={c} l={l} t={MARINO} q={0.24} x={[0, 1.05]} y={[y0, y1]} z={[z, z + ancho]} luz={-0.05} />
          <path d={pared(0, [y0 + 0.1, y1 - 0.08], [z + 0.06, z + ancho - 0.06])} fill={c.termica ? color(0.2) : tono(MARINO, 0.04)} stroke={c.termica ? "none" : AZUL} />
          {Array.from({ length: equipos }, (_, k) => {
            const y = y0 + 0.16 + k * 0.245;
            const cerca = i === 2 ? Math.max(0, 1 - Math.abs(k - 7.2) / 3.4) : 0;
            const falta = (i === 0 && k === 5) || (i === 3 && k > 8) || (i === 1 && k === 9);
            if (falta) return null;
            return (
              <g key={k}>
                <path d={pared(0, [y, y + 0.17], [z + 0.1, z + ancho - 0.1])} fill={c.termica ? color(0.34 + 0.4 * cerca) : tono(ACERO, 0.34 + 0.1 * ((k * 7 + i * 3) % 4))} stroke={c.termica ? "none" : AZUL} strokeWidth=".7" />
                {!c.termica && <path d={l.linea([[0, y + 0.085, z + 0.18], [0, y + 0.085, z + 0.36]])} stroke={AZUL} strokeWidth="3" strokeDasharray="2 2.4" />}
              </g>
            );
          })}
          {i === 2 && <Brasa c={c} id="cd" en={l.xy([0, 0.42, z + ancho / 2])} rx={44} ry={56} tope={0.98} />}
        </g>
      ))}
      {/* escalerilla de cables sobre los racks */}
      {[racks[0] + 0.2, racks[3] + 0.4].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[0.4, 0.8]} y={[y1, y1 + 0.1]} z={[z, z + 0.05]} />
      ))}
      <Bloque c={c} l={l} t={ACERO} x={[0.36, 0.84]} y={[y1 + 0.1, y1 + 0.2]} z={[racks[0], racks[3] + ancho]} />
    </>
  );
}
