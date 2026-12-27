import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO } from "../balanceo/solidos";
import { CUMPLE, NO_CUMPLE, Sello, red } from "./suelo";
import css from "./tierras.module.css";

/**
 * El plano de la planta con sus puntos, como una maqueta sin techo vista desde
 * arriba. Los puntos y las zonas son los de `mapaPuntos` en el JSON, sin cambiar
 * ninguno. En celular no se encoge: las mismas nueve zonas se acomodan a lo alto
 * y cada punto conserva su lugar dentro de la suya.
 */

export interface PuntoPlano {
  tipo: string;
  valor: string;
  clave: string;
  x: number;
  y: number;
}
export interface ZonaPlano {
  nombre: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export type FormatoPlano = "ancho" | "alto";

type Caja = [x0: number, y0: number, x1: number, y1: number];

const MEDIDA = { ancho: { w: 1000, h: 640, letra: 19, muro: 24, t: 6 }, alto: { w: 350, h: 640, letra: 15.4, muro: 15, t: 4 } } as const;
export const CUADRO_PLANO = { ancho: "0 0 1000 640", alto: "0 0 350 640" } as const;

/** Acomodo de celular: tres columnas. */
const ALTO: Record<string, Caja> = {
  Oficinas: [4, 22, 104, 160],
  Almacén: [4, 184, 104, 388],
  Patio: [4, 408, 104, 632],
  "Nave 1": [113, 22, 229, 400],
  "Nave 2": [113, 424, 229, 632],
  Subestación: [238, 22, 346, 140],
  "Nave 3": [238, 164, 346, 292],
  Tanques: [238, 312, 346, 512],
  Servicios: [238, 536, 346, 632],
};
/** Lo que va más apretado en celular lleva su propio lugar, dentro de la misma zona. */
const EN_ALTO: Record<string, [number, number]> = { "Tanque 1": [0.2, 0.23], "Tanque 2": [0.18, 0.71], "Tanque 3": [0.82, 0.9] };

const caja = (z: ZonaPlano, f: FormatoPlano): Caja => (f === "alto" && ALTO[z.nombre]) || [z.x * 10, 24 + z.y * 6.2, (z.x + z.w) * 10, 24 + (z.y + z.h) * 6.2];

const zonaDe = (p: PuntoPlano, zonas: ZonaPlano[]) => zonas.find((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) ?? zonas[0];

function lugar(p: PuntoPlano, zonas: ZonaPlano[], f: FormatoPlano): [number, number] {
  const z = zonaDe(p, zonas);
  const [x0, y0, x1, y1] = caja(z, f);
  const [u, v] = (f === "alto" && (EN_ALTO[p.tipo] ?? (p.clave === "falla" && p.tipo === "Nave 1" ? [0.27, 0.63] : null))) || [(p.x - z.x) / z.w, (p.y - z.y) / z.h];
  return [red(x0 + (x1 - x0) * u), red(y0 + (y1 - y0) * v)];
}

/** Dónde cae un punto, en porcentaje del dibujo: para poner su botón encima. */
export function lugarEnPlano(p: PuntoPlano, zonas: ZonaPlano[], f: FormatoPlano) {
  const [x, y] = lugar(p, zonas, f);
  return { left: red((x / MEDIDA[f].w) * 100), top: red((y / MEDIDA[f].h) * 100) };
}

/* ---------- maqueta ---------- */

const FILO = { stroke: AZUL, strokeWidth: 1, strokeLinejoin: "round" } as const;
const PISO = "#f3f8fc";

/** Bloque visto de arriba: su tapa y su frente. */
function Mueble({ x, y, w, d, h, t = ACERO, luz = 0.8 }: { x: number; y: number; w: number; d: number; h: number; t?: typeof ACERO; luz?: number }) {
  return (
    <>
      <path d={`M${red(x)} ${red(y)}h${red(w)}l${red(h * 0.5)} ${red(h * 0.35)}v${red(d * 0.5)}l${red(-h * 0.5)} ${red(d * 0.5)}z`} fill={AZUL} opacity=".13" />
      <rect x={red(x)} y={red(y - h)} width={red(w)} height={red(d)} fill={tono(t, luz)} {...FILO} />
      <rect x={red(x)} y={red(y - h + d)} width={red(w)} height={red(h)} fill={tono(t, luz * 0.5)} {...FILO} />
    </>
  );
}

/** Edificio sin techo: piso, muros con grueso y la sombra que dejan. */
function Edificio({ c: [x0, y0, x1, y1], muro: h, t }: { c: Caja; muro: number; t: number }) {
  const [w, k] = [x1 - x0, y1 - y0];
  return (
    <>
      <path d={`M${x1} ${y0}l${h * 0.7} ${h * 0.5}V${y1 + h * 0.35}H${x0 + h * 0.7}L${x0} ${y1}z`} fill={AZUL} opacity=".16" />
      <rect x={x0} y={red(y0 - h)} width={w} height={red(k)} fill={tono(HIERRO, 0.62)} {...FILO} />
      <rect x={x0} y={red(y1 - h)} width={w} height={h} fill={tono(ACERO, 0.45)} {...FILO} />
      <rect x={x0 + t} y={red(y0 - h + t)} width={w - 2 * t} height={red(k - 2 * t)} fill={PISO} {...FILO} />
      <path d={Array.from({ length: Math.floor((k - 2 * t - h) / 34) }, (_, i) => `M${x0 + t} ${red(y0 + t + 34 * (i + 1))}H${x1 - t}`).join("") + Array.from({ length: Math.floor((w - 2 * t) / 40) }, (_, i) => `M${x0 + t + 40 * (i + 1)} ${red(y0 + t)}V${red(y1 - h - t)}`).join("")} stroke="#cfdee8" strokeWidth="1" />
      <rect x={x0 + t} y={red(y0 - h + t)} width={w - 2 * t} height={h} fill={tono(ACERO, 0.72)} {...FILO} />
      {/* portón en el muro del frente */}
      <rect x={red(x0 + w * 0.38)} y={red(y1 - h * 0.8)} width={red(w * 0.24)} height={red(h * 0.8)} fill={tono(MARINO, 0.12)} {...FILO} />
      <path d={`M${red(x0 + w * 0.38)} ${red(y1 - h * 0.53)}h${red(w * 0.24)}M${red(x0 + w * 0.38)} ${red(y1 - h * 0.27)}h${red(w * 0.24)}`} stroke={tono(MARINO, 0.6)} strokeWidth="1" />
    </>
  );
}

function Cilindro({ id, x, y, r, h }: { id: string; x: number; y: number; r: number; h: number }) {
  const e = r * 0.62;
  return (
    <>
      <ellipse cx={red(x + h * 0.35)} cy={red(y + h * 0.12)} rx={red(r * 1.08)} ry={red(e * 1.05)} fill={AZUL} opacity=".16" />
      <path d={`M${red(x - r)} ${red(y - h)}V${red(y)}A${red(r)} ${red(e)} 0 0 0 ${red(x + r)} ${red(y)}V${red(y - h)}z`} fill={`url(#${id})`} {...FILO} />
      <ellipse cx={red(x)} cy={red(y - h)} rx={red(r)} ry={red(e)} fill={tono(ACERO, 0.88)} {...FILO} />
      <ellipse cx={red(x)} cy={red(y - h)} rx={red(r * 0.22)} ry={red(e * 0.22)} fill={tono(MARINO, 0.5)} {...FILO} />
    </>
  );
}

/** Lo que hay en cada zona. Las medidas son fracciones de su caja. */
function Contenido({ nombre, c: [x0, y0, x1, y1], f }: { nombre: string; c: Caja; f: FormatoPlano }) {
  const [w, k] = [x1 - x0, y1 - y0];
  const m = f === "ancho" ? 1 : 0.55;
  const X = (u: number) => x0 + w * u;
  const Y = (v: number) => y0 + k * v;
  const mueble = (u: number, v: number, a: number, b: number, h: number, t = ACERO, luz = 0.8) => <Mueble key={`${u}${v}`} x={X(u)} y={Y(v)} w={w * a} d={k * b} h={h * m} t={t} luz={luz} />;
  switch (nombre) {
    case "Oficinas":
      return <>{[0.12, 0.42, 0.7].map((u) => mueble(u, 0.86, 0.2, 0.08, 6, HIERRO))}</>;
    case "Almacén":
      return <>{[0.36, 0.58].map((v) => [0.1, 0.34].map((u) => mueble(u, v, 0.2, 0.07, 16, MARINO, 0.7)))}{mueble(0.4, 0.86, 0.24, 0.05, 14, MARINO, 0.7)}</>;
    case "Nave 1":
      return f === "ancho" ? (
        <>
          {[0.1, 0.35].map((u) => mueble(u, 0.4, 0.13, 0.05, 15, ACERO, 0.7))}
          {mueble(0.1, 0.78, 0.4, 0.08, 14, MARINO, 0.6)}
          {[0.34, 0.6, 0.85].map((v) => mueble(0.71, v, 0.11, 0.05, 20, MARINO, 0.85))}
        </>
      ) : (
        <>
          {mueble(0.12, 0.38, 0.5, 0.03, 16, ACERO, 0.7)}
          {mueble(0.12, 0.92, 0.6, 0.035, 18, MARINO, 0.6)}
          {mueble(0.12, 0.8, 0.36, 0.035, 18, ACERO, 0.7)}
        </>
      );
    case "Nave 2":
      return <>{mueble(0.1, 0.84, 0.34, 0.09, 14, ACERO, 0.7)}{f === "ancho" && [0.3, 0.44].map((u) => mueble(u, 0.42, 0.1, 0.07, 14, MARINO, 0.7))}</>;
    case "Nave 3":
      return f === "alto" && mueble(0.18, 0.92, 0.64, 0.06, 10, ACERO, 0.7);
    case "Servicios":
      return <>{[0.12, 0.64].map((u) => mueble(u, f === "ancho" ? 0.82 : 0.86, 0.2, 0.1, 12, MARINO, 0.7))}</>;
    case "Subestación":
      return <>{mueble(0.14, 0.82, 0.28, 0.1, 22, ACERO, 0.75)}{mueble(0.58, 0.82, 0.28, 0.1, 22, ACERO, 0.75)}</>;
    case "Patio": {
      /* caja de tráiler y su cabina, y los cajones pintados en el piso */
      const [u, v, a, b] = f === "ancho" ? [0.4, 0.22, 0.38, 0.12] : [0.24, 0.2, 0.46, 0.1];
      return (
        <>
          <path d={[0.14, 0.38, 0.62, 0.86].map((q) => `M${red(X(q))} ${red(Y(0.8))}V${red(Y(0.96))}`).join("")} stroke="#fff" strokeWidth="3" />
          <Mueble x={X(u)} y={Y(v)} w={w * a} d={k * b} h={20 * m} t={HIERRO} luz={0.95} />
          <Mueble x={X(u + a + 0.02)} y={Y(v + 0.015)} w={w * 0.12} d={k * b * 0.85} h={15 * m} t={MARINO} luz={0.8} />
        </>
      );
    }
    default:
      return null;
  }
}

/** Zonas al aire libre: solo el piso y su orilla. */
function Abierta({ c: [x0, y0, x1, y1], h, cercada }: { c: Caja; h: number; cercada: boolean }) {
  return <rect x={x0} y={y0 - h} width={x1 - x0} height={red(y1 - y0)} rx="3" fill={cercada ? "#eef4f8" : "#e6eef4"} stroke={AZUL} strokeWidth="1.2" strokeDasharray={cercada ? undefined : "7 5"} />;
}

/** Cerca del frente de la subestación. */
function Cerca({ c: [x0, , x1, y1], h }: { c: Caja; h: number }) {
  const n = 7;
  const y = y1 - h;
  const d = Array.from({ length: n + 1 }, (_, i) => `M${red(x0 + ((x1 - x0) * i) / n)} ${red(y)}v${red(-h * 0.8)}`).join("") + `M${x0} ${red(y - h * 0.76)}H${x1}M${x0} ${red(y - h * 0.3)}H${x1}`;
  return <path d={d} stroke={AZUL} strokeWidth="1.6" fill="none" />;
}

const ABIERTAS = ["Patio", "Tanques", "Subestación"];

/** Cada tanque y la línea que lo une a su punto; al Tanque 1 le falta un tramo. */
function Tanques({ id, puntos, zonas, f }: { id: string; puntos: PuntoPlano[]; zonas: ZonaPlano[]; f: FormatoPlano }) {
  const m = f === "ancho" ? 1 : 0.62;
  const corre: Record<string, [number, number]> = f === "ancho" ? { "Tanque 1": [4, 102], "Tanque 2": [6, 64], "Tanque 3": [-8, -52] } : { "Tanque 1": [62, 6], "Tanque 2": [54, 4], "Tanque 3": [-58, 6] };
  return (
    <>
      {puntos
        .filter((p) => corre[p.tipo])
        .map((p) => {
          const [x, y] = lugar(p, zonas, f);
          const [dx, dy] = corre[p.tipo];
          const [tx, ty] = [x + dx, y + dy];
          return (
            <g key={p.tipo}>
              <path d={`M${x} ${y}L${red(tx)} ${red(ty - 14 * m)}`} stroke={AZUL} strokeWidth="2.4" strokeDasharray={p.clave === "falla" ? "4 5" : undefined} opacity={p.clave === "falla" ? 0.55 : 0.9} />
              <Cilindro id={id} x={tx} y={ty} r={(f === "ancho" ? 31 : 30) * (f === "ancho" ? 1 : 0.72)} h={(f === "ancho" ? 34 : 38) * m} />
            </g>
          );
        })}
    </>
  );
}

/* ---------- el dibujo ---------- */

export interface DibujoPlanoProps {
  formato: FormatoPlano;
  puntos: PuntoPlano[];
  zonas: ZonaPlano[];
  /** Lo que se escribe junto a un punto sin valor: "Sin lectura". */
  sinLectura: string;
  /** El punto que se corrige y su valor ya corregido: aparece con data-estado="bien". */
  corregido?: { tipo: string; valor: string };
  /** Miniatura: sin letras. */
  mini?: boolean;
}

/**
 * Los verdes son círculos con palomita y van sin texto; los rojos, rombos más
 * grandes con su valor al lado. `data-elegido="0"` a "3", afuera, pone el anillo
 * al rojo que se tocó (en el orden en que vienen en `puntos`).
 */
export function DibujoPlano({ formato: f, puntos, zonas, sinLectura, corregido, mini }: DibujoPlanoProps) {
  const { w, h, letra, muro, t } = MEDIDA[f];
  const id = `tf-pl-${f}${mini ? "-mini" : ""}`;
  const rojos = puntos.filter((p) => p.clave === "falla");
  const escrito = (p: PuntoPlano) => (p.valor === "" ? sinLectura : /\d/.test(p.valor) ? `${p.valor} Ω` : p.valor);
  const largo = (s: string) => Math.round(s.length * letra * 0.53 + letra * 0.7);
  /** El valor, dentro de su zona: si no cabe de corrido, en dos renglones. */
  const placa = (p: PuntoPlano, texto: string, cumple: boolean) => {
    if (mini) return null;
    const [x, y] = lugar(p, zonas, f);
    const [x0, , x1] = caja(zonaDe(p, zonas), f);
    const renglones = largo(texto) > x1 - x0 - 6 ? texto.split(" ") : [texto];
    const a = Math.max(...renglones.map(largo));
    /* a un lado cuando abajo taparía la línea que lo une a su tanque */
    const lado = f === "ancho" && p.tipo === "Tanque 1";
    const px = lado ? x + 31 : Math.min(Math.max(x0 + 3, x - a / 2), x1 - a - 3);
    const py = lado ? y - 24 : y + 20;
    return (
      <g>
        <rect x={red(px)} y={red(py)} width={a} height={red(letra * (0.42 + renglones.length * 1.08))} rx="3" fill={cumple ? CUMPLE : NO_CUMPLE} stroke="#fff" strokeWidth="1.6" />
        {renglones.map((r, i) => (
          <text key={r} x={red(px + a / 2)} y={red(py + letra * (1.1 + i * 1.08))} textAnchor="middle" fontSize={letra} fontWeight="700" fill="#fff">
            {r}
          </text>
        ))}
      </g>
    );
  };
  return (
    <svg viewBox={CUADRO_PLANO[f]} className="h-auto w-full" aria-hidden="true">
      <linearGradient id={id}>
        <stop offset="0" stopColor={tono(ACERO, 0.6)} />
        <stop offset=".25" stopColor={tono(ACERO, 0.95)} />
        <stop offset=".7" stopColor={tono(ACERO, 0.4)} />
        <stop offset="1" stopColor={tono(ACERO, 0.1)} />
      </linearGradient>
      <rect width={w} height={h} fill="#d5e3ec" />
      {f === "ancho" && <path d={`M262 10V${h - 8}M702 10V${h - 8}`} stroke="#fff" strokeWidth="4" strokeDasharray="22 18" />}
      {zonas.map((z) => {
        const c = caja(z, f);
        return (
          <g key={z.nombre}>
            {ABIERTAS.includes(z.nombre) ? <Abierta c={c} h={muro} cercada={z.nombre === "Subestación"} /> : <Edificio c={c} muro={muro} t={t} />}
            <g transform={`translate(0 ${-muro * 0.4})`}>
              <Contenido nombre={z.nombre} c={c} f={f} />
            </g>
            {z.nombre === "Subestación" && <Cerca c={c} h={muro} />}
            {!mini && (
              <text x={c[0] + (f === "ancho" && z.nombre !== "Subestación" ? 14 : 8)} y={red(c[1] - muro + t + (ABIERTAS.includes(z.nombre) ? 0 : muro) + letra * 1.15)} fontSize={letra} fontWeight="700" fill={AZUL}>
                {z.nombre}
              </text>
            )}
          </g>
        );
      })}
      <Tanques id={id} puntos={puntos} zonas={zonas} f={f} />
      {puntos.map((p, i) => {
        if (p.clave === "falla") return null;
        const [x, y] = lugar(p, zonas, f);
        return <Sello key={i} x={x} y={y} cumple r={mini ? 15 : f === "ancho" ? 12 : 10} />;
      })}
      {rojos.map((p, i) => {
        const [x, y] = lugar(p, zonas, f);
        const r = f === "ancho" ? 18 : 15;
        const cambia = corregido?.tipo === p.tipo;
        return (
          <g key={`${p.tipo}${p.x}`}>
            <circle className={css[`anillo${i}`]} cx={x} cy={y} r={r * 1.62} fill="none" stroke={AZUL} strokeWidth="4" />
            <g className={cambia ? css.soloFalla : undefined}>
              <Sello x={x} y={y} cumple={false} r={r} />
              {placa(p, escrito(p), false)}
            </g>
            {cambia && (
              <g className={css.soloBien}>
                <Sello x={x} y={y} cumple r={r} />
                {placa(p, corregido.valor, true)}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
