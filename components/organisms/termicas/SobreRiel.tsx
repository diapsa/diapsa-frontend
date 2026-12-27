import type { ServiceRiel } from "@/types/servicio";
import type { P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, vista } from "../balanceo/solidos";
import { EnTermico, OJO_LARGO, PISO_LARGO, corrimiento, cuadroDe, enEstacion, falla, finDe, vistaLarga as l, type Tramo } from "./BandaLarga";
import { CuerpoCamara, lente } from "./Camara";
import { Bloque, Caras, Cono, Esquinas, Tubo, alFondo, apuntado, contorno, resta, suma, unidad, type Capa, type Cuadro } from "./trazos";

/**
 * La misma banda larga con una cámara que la recorre sobre un riel montado a
 * un lado, a la altura de los rodillos. Dibujo propio y genérico: un carro
 * bajo de dos ruedas con la misma cámara naranja de los demás dibujos.
 *
 * Además de `--k` (dónde está la falla), acepta `--c`: en qué estación va la
 * cámara. Si no se da, va directo a la falla. Admite decimales.
 */

const X = -1.95;
const RIEL: [number, number] = [-0.86, -0.66];
const ATRAS = 1.32;

/** Medidas con la falla en z = 0. */
const CAMARA: P3 = [X, -0.06, -ATRAS];
const OIDO: P3 = [X, -0.36, -ATRAS + 0.1];
const MIRA: Cuadro = { c: [-0.72, 0.06, 0], u: [0, 0, 0.46], v: [0, 0.44, 0] };

function Riel({ t }: { t: Tramo }) {
  const c: Capa = { id: `rl${t.id}` };
  const [z0, z1] = [-1.75, finDe(t) + 0.35];
  const n = Math.round((z1 - z0) / 2);
  return (
    <>
      {Array.from({ length: n + 1 }, (_, i) => z0 + 0.25 + ((z1 - z0 - 0.5) * i) / n).map((z) => (
        <g key={z}>
          <Bloque c={c} l={l} t={ACERO} x={[X - 0.12, X + 0.12]} y={[PISO_LARGO, PISO_LARGO + 0.05]} z={[z - 0.12, z + 0.12]} />
          <Bloque c={c} l={l} t={ACERO} x={[X - 0.04, X + 0.04]} y={[PISO_LARGO + 0.05, RIEL[0]]} z={[z - 0.045, z + 0.045]} />
        </g>
      ))}
      {/* perfil: patín, alma y patín */}
      <Bloque c={c} l={l} t={ACERO} x={[X - 0.09, X + 0.09]} y={[RIEL[0], RIEL[0] + 0.035]} z={[z0, z1]} />
      <Bloque c={c} l={l} t={MARINO} x={[X - 0.02, X + 0.02]} y={[RIEL[0] + 0.035, RIEL[1] - 0.035]} z={[z0, z1]} />
      <Bloque c={c} l={l} t={ACERO} x={[X - 0.09, X + 0.09]} y={[RIEL[1] - 0.035, RIEL[1]]} z={[z0, z1]} luz={0.1} />
      {[z0, z1].map((z) => (
        <Bloque key={z} c={c} l={l} t={MARINO} x={[X - 0.11, X + 0.11]} y={[RIEL[1], RIEL[1] + 0.12]} z={[z - 0.04, z + 0.04]} />
      ))}
    </>
  );
}

/** Carro de dos ruedas con cámara térmica, cámara visible y micrófono. */
function Carro() {
  const c: Capa = { id: "rlc" };
  const m = vista(OJO_LARGO, [X, 0, -ATRAS]);
  const dir = resta(MIRA.c, CAMARA);
  /* la visible y el micrófono apuntan a lo mismo que la térmica */
  const v = unidad(dir);
  const chica = apuntado(OJO_LARGO, suma([X - 0.02, 0.21, -ATRAS + 0.02], v, -0.12), dir);
  const oido = apuntado(OJO_LARGO, OIDO, dir);
  const alto = RIEL[1];
  const redondo = (x: number, y: number, z: number, r: number) => l.linea(Array.from({ length: 16 }, (_, k) => [x, y + r * Math.sin((k * Math.PI) / 8), z - ATRAS + r * Math.cos((k * Math.PI) / 8)] as P3), true);
  return (
    <>
      {/* ruedas de abajo: abrazan el patín y el carro no se puede salir */}
      {[-0.27, 0.27].map((z, i) => (
        <Tubo key={z} c={c} id={`r${i}`} l={alFondo(OJO_LARGO, [X - 0.1, RIEL[0] - 0.05, z - ATRAS])} t={HIERRO} r={0.05} de={0} a={0.1} grueso={0.9} />
      ))}
      <Bloque c={c} l={m} t={MARINO} x={[-0.13, 0.13]} y={[alto + 0.02, alto + 0.17]} z={[-0.4, 0.4]} luz={0.14} />
      {/* placa de este lado, con los ejes de las cuatro ruedas */}
      <Caras
        c={c}
        l={m}
        t={ACERO}
        luz={0.12}
        caras={[
          [[-0.17, alto - 0.28, -0.32], [-0.17, alto - 0.28, 0.32], [-0.17, alto - 0.12, 0.44], [-0.17, alto + 0.17, 0.44], [-0.17, alto + 0.17, -0.44], [-0.17, alto - 0.12, -0.44]],
          [[-0.17, alto - 0.12, 0.44], [-0.13, alto - 0.12, 0.44], [-0.13, alto + 0.17, 0.44], [-0.17, alto + 0.17, 0.44]],
          [[-0.17, alto - 0.28, 0.32], [-0.13, alto - 0.28, 0.32], [-0.13, alto - 0.12, 0.44], [-0.17, alto - 0.12, 0.44]],
          [[-0.17, alto + 0.17, -0.44], [-0.17, alto + 0.17, 0.44], [-0.13, alto + 0.17, 0.44], [-0.13, alto + 0.17, -0.44]],
        ]}
      />
      <path d={[[0.07, 0.29], [0.07, -0.29], [-0.19, 0.22], [-0.19, -0.22]].map(([y, z]) => redondo(X - 0.17, alto + y, z, 0.062)).join("")} fill="#5d86a0" stroke={AZUL} strokeWidth="1" />
      <path d={[[0.07, 0.29], [0.07, -0.29], [-0.19, 0.22], [-0.19, -0.22]].map(([y, z]) => redondo(X - 0.17, alto + y, z, 0.022)).join("")} fill={AZUL} />
      <Bloque c={c} l={m} t={MARINO} x={[-0.08, 0.08]} y={[alto + 0.17, -0.22]} z={[-0.12, 0.1]} luz={0.1} />
      {/* micrófono: bocina chica */}
      <Tubo c={c} id="o" l={oido} t={ACERO} r={0.035} r2={0.09} de={0} a={0.16} cara={0.3} />
      <CuerpoCamara o={OJO_LARGO} id="rlk" en={CAMARA} a={MIRA.c} t={0.82} visera={false} />
      <Bloque c={c} l={m} t={MARINO} x={[-0.04, 0.04]} y={[0.05, 0.13]} z={[-0.06, 0.04]} />
      <Tubo c={c} id="v" l={chica} t={HIERRO} r={0.075} de={0} a={0.36} />
      <Tubo c={c} id="w" l={chica} t={MARINO} r={0.062} de={0.36} a={0.41} cara={0.15} />
    </>
  );
}

/** El riel y el carro, una sola vez. Solo se monta si la página enseña el riel. */
export function SurtidoRiel({ tramos }: { tramos: Tramo[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="rl-carro">
          <Carro />
        </g>
        <g id="rl-cono">
          <Cono id="rl-luz" l={l} desde={lente(CAMARA, MIRA.c)} k={MIRA} />
        </g>
        <g id="rl-esquinas">
          <Esquinas l={l} k={MIRA} largo={0.3} ancho={3.4} />
        </g>
        <clipPath id="rl-corte">
          <path d={contorno(l, MIRA)} />
        </clipPath>
        {tramos.map((t) => (
          <g key={t.id} id={`rl-${t.id}`}>
            <Riel t={t} />
          </g>
        ))}
      </defs>
    </svg>
  );
}

function Capas({ t, id, apagada = 1 }: { t: Tramo; id: string; apagada?: number }) {
  const donde = `var(--c, ${falla(t)})`;
  return (
    <>
      <use href={`#bl-${t.id}`} opacity={apagada} />
      <use href={`#rl-${t.id}`} />
      <g style={enEstacion(t, donde)}>
        <use href="#rl-cono" />
        <g clipPath="url(#rl-corte)">
          <g style={enEstacion(t, donde, true)}>
            <EnTermico t={t} id={id} />
          </g>
        </g>
        <use href="#rl-esquinas" />
        <use href="#rl-carro" />
      </g>
    </>
  );
}

/** La banda completa con la cámara que la recorre. */
export function BandaConRiel({ tramo, className, apagada }: { tramo: Tramo; className?: string; apagada?: number }) {
  return (
    <svg viewBox={cuadroDe(tramo)} className={className ?? "h-auto w-full"} aria-hidden="true">
      <Capas t={tramo} id="r" apagada={apagada} />
    </svg>
  );
}

/** Rótulo sólido con su hilo; `d` dice hacia qué lado se escribe. */
function Rotulo({ en, a, texto, d }: { en: [number, number]; a: [number, number]; texto: string; d: 1 | -1 }) {
  const letra = 17;
  const ancho = Math.round(texto.length * letra * 0.55 + 14);
  const x0 = d > 0 ? a[0] : a[0] - ancho;
  return (
    <>
      <path d={`M${en[0].toFixed(1)} ${en[1].toFixed(1)}L${a[0].toFixed(1)} ${a[1].toFixed(1)}`} stroke={AZUL} strokeWidth="4.4" />
      <path d={`M${en[0].toFixed(1)} ${en[1].toFixed(1)}L${a[0].toFixed(1)} ${a[1].toFixed(1)}`} stroke="#fff" strokeWidth="1.8" />
      <circle cx={en[0]} cy={en[1]} r="3" fill="#fff" stroke={AZUL} strokeWidth="1.4" />
      <rect x={x0} y={a[1] - 13} width={ancho} height="26" rx="2" fill="#fff" />
      <text x={x0 + ancho / 2} y={a[1] + 5} textAnchor="middle" fill={AZUL} fontSize={letra} fontWeight="700">
        {texto}
      </text>
    </>
  );
}

/** El mismo dibujo de cerca: el equipo en su riel frente al rodillo dañado, con lo que lleva. */
export function RielDeCerca({ tramo, estacion = 4, lleva }: { tramo: Tramo; estacion?: number; lleva: ServiceRiel["lleva"] }) {
  const [dx, dy] = corrimiento(tramo).map((v) => v * estacion);
  const punto = (p: P3): [number, number] => {
    const [x, y] = l.xy(p);
    return [x + dx, y + dy];
  };
  const [x, y] = punto([-1.2, 0, 0]);
  /** Dónde está cada cosa, hacia dónde sale su rótulo y de qué lado se escribe. */
  const donde: Record<ServiceRiel["lleva"][number]["id"], [P3, [number, number], 1 | -1]> = {
    visible: [[X - 0.06, 0.23, -ATRAS], [-32, -18], -1],
    termica: [[X - 0.13, -0.08, -ATRAS - 0.14], [-24, 16], -1],
    microfono: [[X, -0.37, -ATRAS + 0.22], [34, 20], 1],
  };
  return (
    <svg
      viewBox={`${Math.round(x - 310)} ${Math.round(y - 76)} 378 182`}
      className="h-auto w-full"
      style={{ "--k": estacion, "--c": estacion } as React.CSSProperties}
      role="img"
      aria-label={`El equipo de cerca: ${lleva.map((p) => p.nombre).join(", ").toLowerCase()}`}
    >
      <Capas t={tramo} id="z" />
      {lleva.map((p) => {
        const [en, [ax, ay], d] = donde[p.id];
        const q = punto(en);
        return <Rotulo key={p.id} en={q} a={[q[0] + ax, q[1] + ay]} texto={p.nombre} d={d} />;
      })}
    </svg>
  );
}
