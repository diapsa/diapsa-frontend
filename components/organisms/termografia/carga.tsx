import { CARGAS, CARGA_MINIMA, color, medida, neta, type Escala } from "./paleta";
import { COLOR_ESTADO } from "./estados";

/** Las gráficas de Termografía. Todas salen de medida() y neta(): el número y el dibujo siempre coinciden. */

const TINTA = "#002338";
const f1 = (v: number) => v.toFixed(1);

/* ---------- dos columnas: esta conexión y su gemela ---------- */

interface ColumnasProps {
  este: number;
  gemelo: number;
  /** La diferencia ya redondeada, para que no baile un decimal. */
  dif: number;
  /** De qué a qué temperatura van las columnas. */
  escala: Escala;
  /** Con qué escala se pintan, si no es la misma. */
  pinta?: Escala;
  /** Letreros de abajo. */
  nombres: [string, string];
  titulo?: string;
}

/** Dos temperaturas del color que les toca y, arriba, lo que las separa. Va sobre blanco o azul claro. */
export function Columnas({ este, gemelo, dif, escala, pinta = escala, nombres, titulo }: ColumnasProps) {
  const [base, alto] = [196, 150];
  const y = (t: number) => base - ((t - escala.piso) / (escala.tope - escala.piso)) * alto;
  const cols = [{ x: 34, t: este, n: nombres[0], raya: undefined }, { x: 140, t: gemelo, n: nombres[1], raya: "7 4" }];
  const [ya, yb] = [y(este), y(gemelo)];
  return (
    <svg viewBox="0 0 330 236" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} fill={TINTA}>
      <path d={`M14 ${base}H318`} stroke={TINTA} strokeWidth="2" />
      {cols.map(({ x, t, n, raya }) => (
        <g key={n}>
          <path d={`M${x + 64} ${y(t)}l12 -9V${base - 9}l-12 9z`} fill={color(t, pinta)} stroke={TINTA} strokeWidth="1.4" strokeLinejoin="round" />
          <path d={`M${x + 64} ${y(t)}l12 -9V${base - 9}l-12 9z`} fill={TINTA} opacity=".3" />
          <path d={`M${x} ${y(t)}l12 -9H${x + 76}l-12 9z`} fill={color(t, pinta)} stroke={TINTA} strokeWidth="1.4" strokeLinejoin="round" />
          <path d={`M${x} ${y(t)}l12 -9H${x + 76}l-12 9z`} fill="#fff" opacity=".4" />
          <rect x={x} y={y(t)} width="64" height={base - y(t)} fill={color(t, pinta)} stroke={TINTA} strokeWidth="1.4" />
          <path d={`M${x + 3} ${base + 33}h62`} stroke={raya ? TINTA : "#fc9f01"} strokeWidth="4" strokeDasharray={raya} />
          <text x={x + 34} y={base + 22} textAnchor="middle" fontSize="24" fontWeight="800">{n}</text>
          <text x={x + 38} y={y(t) - 15} textAnchor="middle" fontSize="24" fontWeight="800">{f1(t)} °C</text>
        </g>
      ))}
      <path d={`M${cols[1].x + 80} ${yb}H258M${cols[1].x + 80} ${ya}H258`} stroke={TINTA} strokeWidth="1.4" strokeDasharray="4 4" />
      <path d={`M250 ${ya}V${yb}M244 ${ya}h12M244 ${yb}h12`} stroke={TINTA} strokeWidth="3" fill="none" />
      <text x="264" y={(ya + yb) / 2 + 3} fontSize="26" fontWeight="800">{f1(dif)}</text>
      <text x="264" y={(ya + yb) / 2 + 26} fontSize="24" fontWeight="700">°C</text>
    </svg>
  );
}

/* ---------- la regla de decisión ---------- */

const FIN_REGLA = 30;
const TRAMOS = [
  { accion: "investiga" as const, de: 1, a: 3 },
  { accion: "programa" as const, de: 4, a: 15 },
  { accion: "repara" as const, de: 15, a: FIN_REGLA },
];

/**
 * Regla de 0 a 30 °C de diferencia con sus tres tramos. Los huecos no se
 * pintan: la tabla va en grados enteros y ahí no dice nada. Sin `dif`, sin marca.
 */
export function Regla({ dif, titulo }: { dif?: number; titulo?: string }) {
  const x = (d: number) => 14 + (Math.min(d, FIN_REGLA) / FIN_REGLA) * 312;
  const activa = dif === undefined ? null : neta(dif);
  const m = dif === undefined ? 0 : x(dif);
  const w = 74;
  const mx = Math.max(2, Math.min(338 - w, m - w / 2));
  return (
    <svg viewBox="0 0 340 92" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} fill={TINTA}>
      <rect x="14" y="44" width="312" height="18" fill="#fff" stroke={TINTA} strokeWidth="1.4" />
      {TRAMOS.map((t) => (
        <rect key={t.accion} x={x(t.de)} y={44} width={x(t.a) - x(t.de)} height="18" fill={COLOR_ESTADO[t.accion]} stroke={TINTA} strokeWidth="1.4" opacity={activa && activa !== t.accion ? 0.35 : 1} />
      ))}
      {[0, 4, 15, FIN_REGLA].map((d) => (
        <g key={d}>
          <path d={`M${x(d)} 62v7`} stroke={TINTA} strokeWidth="1.6" />
          <text x={x(d)} y="86" textAnchor={d === FIN_REGLA ? "end" : d ? "middle" : "start"} fontSize="17" fontWeight="700">{d === FIN_REGLA ? "30 °C" : d}</text>
        </g>
      ))}
      {dif !== undefined && (
        <g>
          <path d={`M${m - 7} 32h14l-7 12z`} />
          <path d={`M${m} 40V64`} stroke={TINTA} strokeWidth="3" />
          <rect x={mx} y="4" width={w} height="28" />
          <text x={mx + w / 2} y="24" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">{f1(dif)} °C</text>
        </g>
      )}
    </svg>
  );
}

/* ---------- cinco cargas, la misma falla ---------- */

/**
 * La diferencia entre las dos conexiones a cada carga. Abajo del mínimo la
 * barra va hueca y a rayas: se midió, pero no se califica.
 */
export function BarrasCarga({ id, actual, titulo }: { id: string; actual: number; titulo?: string }) {
  const base = 176;
  const y = (d: number) => base - (d / 30) * 150;
  return (
    <svg viewBox="0 0 340 208" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} fill={TINTA}>
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="7" height="7" fill="#fff" />
        <rect width="2.6" height="7" fill="#6b8494" />
      </pattern>
      {[4, 15].map((d) => (
        <g key={d}>
          <path d={`M30 ${y(d)}H334`} stroke={TINTA} strokeWidth="1.3" strokeDasharray="4 5" opacity=".6" />
          <text x="25" y={y(d) + 5} textAnchor="end" fontSize="15" fontWeight="700">{d}</text>
        </g>
      ))}
      {CARGAS.map((c, i) => {
        const { dif } = medida(c);
        const x = 38 + i * 60;
        const activo = c === actual;
        const estado = c < CARGA_MINIMA ? null : neta(dif);
        return (
          <g key={c}>
            <g opacity={activo ? 1 : 0.6}>
            <path d={`M${x + 40} ${y(dif)}l8 -6V${base - 6}l-8 6z`} fill={estado ? COLOR_ESTADO[estado] : "#c3d0d8"} stroke={TINTA} strokeWidth="1.2" strokeLinejoin="round" />
            <path d={`M${x + 40} ${y(dif)}l8 -6V${base - 6}l-8 6z`} opacity=".32" />
            <path d={`M${x} ${y(dif)}l8 -6h40l-8 6z`} fill={estado ? COLOR_ESTADO[estado] : "#e4ebef"} stroke={TINTA} strokeWidth="1.2" strokeLinejoin="round" />
            <rect x={x} y={y(dif)} width="40" height={base - y(dif)} fill={estado ? COLOR_ESTADO[estado] : `url(#${id})`} stroke={TINTA} strokeWidth={activo ? 2.6 : 1.2} />
            </g>
            <text x={x + 23} y={y(dif) - 12} textAnchor="middle" fontSize={activo ? 20 : 15} fontWeight="800" stroke="#fff" strokeWidth="5" paintOrder="stroke">{f1(dif)}</text>
            <text x={x + 21} y={base + 21} textAnchor="middle" fontSize="15" fontWeight={activo ? 800 : 600}>{c} %</text>
            {activo && <path d={`M${x - 2} ${base + 28}h46`} stroke="#fc9f01" strokeWidth="4" />}
          </g>
        );
      })}
      <path d={`M30 ${base}H334`} stroke={TINTA} strokeWidth="2" />
    </svg>
  );
}

/* ---------- medidor de carga ---------- */

/** Carátula de 0 a 100 % de carga, con su zona de "no se califica" a rayas. */
export function Medidor({ id, carga, className = "" }: { id: string; carga: number; className?: string }) {
  const punto = (c: number, r: number) => {
    const a = Math.PI * (1 - c / 100);
    return `${(80 + r * Math.cos(a)).toFixed(1)} ${(84 - r * Math.sin(a)).toFixed(1)}`;
  };
  const arco = (de: number, a: number) => `M${punto(de, 66)}A66 66 0 0 1 ${punto(a, 66)}L${punto(a, 50)}A50 50 0 0 0 ${punto(de, 50)}z`;
  return (
    <svg viewBox="0 0 160 100" className={`block h-auto w-full ${className}`} aria-hidden="true">
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="#fff" />
        <rect width="2.4" height="6" fill="#6b8494" />
      </pattern>
      <path d="M4 88a76 76 0 0 1 152 0v8H4z" fill="#e8f1f8" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
      <path d={arco(0, CARGA_MINIMA)} fill={`url(#${id})`} stroke={TINTA} strokeWidth="1.2" />
      <path d={arco(CARGA_MINIMA, 100)} fill="#fff" stroke={TINTA} strokeWidth="1.2" />
      {carga > CARGA_MINIMA && <path d={arco(CARGA_MINIMA, carga)} fill="#fc9f01" stroke={TINTA} strokeWidth="1.2" />}
      {CARGAS.map((c) => <path key={c} d={`M${punto(c, 70)}L${punto(c, 47)}`} stroke={TINTA} strokeWidth="1.8" />)}
      <g className="transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `rotate(${(carga / 100) * 180 - 90}deg)`, transformOrigin: "80px 84px" }}>
        <path d="M76.6 84L80 28L83.4 84z" fill="#c81e1e" stroke={TINTA} strokeWidth="1.2" strokeLinejoin="round" />
      </g>
      <circle cx="80" cy="84" r="8" fill={TINTA} />
      <circle cx="78" cy="82" r="2.6" fill="#fff" opacity=".6" />
    </svg>
  );
}
