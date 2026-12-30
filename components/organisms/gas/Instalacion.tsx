import { Compresor, Filtro, Manometro, Soporte, Valvula } from "./piezas";
import { F, L, Luces, Soldadura, Tubo, c, caja } from "./solidos";

/**
 * La instalación de gas de la página: entra del piso, pasa la válvula y el
 * filtro al aire libre y llega al compresor, en su cuarto. Se define una vez,
 * en el servidor, y cada dibujo la toma con <use>.
 */

const rango = (n: number, de: number, paso: number) => Array.from({ length: n }, (_, i) => de + i * paso);

/** Cerca de malla al fondo, muy tenue. */
const Cerca = ({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) => (
  <g stroke={c("lejos")} fill="none" strokeLinecap="round">
    <path d={caja(x0, y0 + 5, x1 - x0, y1 - y0 - 5)} fill="url(#fg-malla)" stroke="none" />
    <path d={`M${x0} ${y0 + 5}H${x1}`} strokeWidth="2" />
    <path d={rango(Math.floor((x1 - x0) / 104) + 1, x0 + 10, 104).map((x) => `M${x} ${y1}V${y0}`).join("")} strokeWidth="5" />
  </g>
);

/** Cuarto con la pared de enfrente quitada; los muros y el techo se ven cortados. */
function Cuarto({ x0, x1, techo, piso, puerta, lampara }: { x0: number; x1: number; techo: number; piso: number; puerta: number; lampara: number }) {
  const m = 14;
  const alto = techo - 18;
  return (
    <>
      <path d={caja(x0, techo, x1 - x0, piso - techo)} fill={c("pared")} />
      <path d={caja(x0, techo, x1 - x0, piso - techo)} fill="url(#fg-cae)" opacity=".7" />
      <path d={caja(x0, piso - 12, x1 - x0, 12)} fill={c("zoclo")} />
      {/* puerta cerrada, al fondo */}
      <path d={caja(puerta - 5, piso - 199, 88, 199)} fill={c("zoclo")} {...L} />
      <path d={caja(puerta, piso - 194, 78, 194)} fill={c("puerta")} {...L} />
      <path d={`${caja(puerta + 11, piso - 182, 56, 66)}${caja(puerta + 11, piso - 104, 56, 84)}`} fill="none" {...F} opacity=".55" />
      <path d={`M${puerta + 66} ${piso - 100}h-13`} stroke={c("trazo")} strokeWidth="4.5" strokeLinecap="round" />
      {/* lámpara cerrada */}
      <path d={`M${lampara} ${techo}v13`} stroke={c("trazo")} strokeWidth="4" />
      <path d={`M${lampara - 15} ${techo + 21}q1 -9 9 -9h12q8 0 9 9z`} fill={c("oscuro")} {...L} />
      <path d={`M${lampara - 11} ${techo + 21}h22v5q0 12 -11 12t-11 -12z`} fill="#fff" {...L} />
      <path d={`M${lampara - 4} ${techo + 21}v15M${lampara + 4} ${techo + 21}v15`} {...F} />
      {/* techo y muros cortados */}
      <path d={`M${x0 - 10} ${alto}H${x1 + 10}V${techo}H${x1}V${piso}H${x1 - m}V${techo}H${x0 + m}V${piso}H${x0}V${techo}H${x0 - 10}Z`} fill={c("muro")} {...L} />
      <path d={rango(Math.floor((x1 - x0 + 8) / 12), x0 - 4, 12).map((x) => `M${x} ${techo - 3}l9 -12`).join("") + rango(Math.floor((piso - techo) / 12), techo + 14, 12).map((y) => `M${x0 + 2.5} ${y}l9 -9M${x1 - m + 2.5} ${y}l9 -9`).join("")} stroke={c("corte")} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M${x0 - 12} ${alto}H${x1 + 12}`} stroke={c("trazo")} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

/** Donde un tubo atraviesa un muro o el piso. */
const Pasa = ({ x, y, w = 30, de }: { x: number; y: number; w?: number; de: "muro" | "piso" }) =>
  de === "muro" ? <path d={caja(x - 11, y - w / 2 - 6, 22, w + 12, 2)} fill={c("oscuro")} {...L} /> : <path d={`M${x - w / 2 - 9} ${y}q2 -9 9 -9h${w}q7 0 9 9z`} fill={c("losa")} {...L} />;

function Ancho() {
  return (
    <>
      <path d="M0 0H1240V380H0Z" fill={c("cielo")} />
      <path d="M0 312C90 288 170 304 260 292S430 270 540 296S700 300 790 286V380H0Z" fill={c("lejos")} opacity=".5" />
      <Cerca x0={0} x1={775} y0={302} y1={372} />
      <path d="M0 372H1240V430H0Z" fill={c("piso")} />
      <path d="M0 372H1240V378H0Z" fill={c("orilla")} />
      <Cuarto x0={775} x1={1218} techo={96} piso={372} puerta={1112} lampara={1064} />
      <path d="M0 372H1240" {...L} />

      <Soporte x={128} y={250} h={122} />
      <Soporte x={318} y={250} h={122} />
      <Soporte x={712} y={150} h={222} />
      <Tubo d="M58 372V276Q58 250 84 250H390" />
      <Pasa x={58} y={372} de="piso" />
      <Soldadura x={58} y={280} giro={90} />
      <Soldadura x={88} y={250} />
      <Tubo d="M630 150H864Q890 150 890 176" />
      <Soldadura x={672} y={150} />
      <Soldadura x={860} y={150} />
      <Pasa x={782} y={150} de="muro" />
      <g transform="translate(355 235)">
        <Manometro />
      </g>
      <g transform="translate(218 250)">
        <Valvula />
      </g>
      <g transform="translate(480 372)">
        <Filtro />
      </g>
      <g transform="translate(890 262)">
        <Compresor />
      </g>
      <Pasa x={824} y={372} w={24} de="piso" />
    </>
  );
}

/** Las piezas de arriba van un poco más chicas para que quepan sin apretarse. */
const T = 0.785;

function Alto() {
  return (
    <>
      <path d="M0 0H720V600H0Z" fill={c("cielo")} />
      <path d="M0 236C90 216 170 232 260 222S430 202 540 226S660 226 720 216V290H0Z" fill={c("lejos")} opacity=".5" />
      <Cerca x0={0} x1={720} y0={224} y1={282} />
      <Cerca x0={0} x1={116} y0={502} y1={572} />
      <path d="M0 572H720V600H0Z" fill={c("piso")} />
      <path d="M0 572H720V577H0Z" fill={c("orilla")} />
      <Cuarto x0={116} x1={710} techo={320} piso={572} puerta={170} lampara={430} />
      <path d="M0 572H720" {...L} />
      {/* la losa de arriba */}
      <path d="M0 282H720V302H0Z" fill={c("losa")} {...L} />
      <path d="M0 282H720V287H0Z" fill={c("orilla")} />
      <path d="M0 282H720" {...L} />

      <g transform={`translate(0 282) scale(${T})`}>
        <Soporte x={245} y={-117} h={117} />
        <Tubo d="M46 0V-91Q46 -117 72 -117H350" />
        <Pasa x={46} y={0} de="piso" />
        <Soldadura x={46} y={-87} giro={90} />
        <g transform="translate(302 -132)">
          <Manometro />
        </g>
        <g transform="translate(154 -117)">
          <Valvula />
        </g>
        <Soporte x={676} y={-217} h={217} />
        <Tubo d="M590 -217H743.5Q769.5 -217 769.5 -191V120" />
        <Soldadura x={739} y={-217} />
        <Soldadura x={769.5} y={-187} giro={90} />
        <Pasa x={769.5} y={0} de="piso" />
        <g transform="translate(439 5)">
          <Filtro />
        </g>
      </g>
      <Tubo d="M604 306V374" />
      <path d={caja(583, 301, 42, 23, 2)} fill={c("oscuro")} {...L} />
      <g transform="translate(604 462) scale(-1 1)">
        <Compresor />
      </g>
      <Pasa x={670} y={572} w={24} de="piso" />
    </>
  );
}

/** Va una vez en la página, antes del primer dibujo. */
export function Surtido() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <Luces />
        <g id="fg-ancho">
          <Ancho />
        </g>
        <g id="fg-alto">
          <Alto />
        </g>
      </defs>
    </svg>
  );
}
