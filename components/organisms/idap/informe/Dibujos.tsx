import { ONDA, PUNTOS, RODAMIENTO } from "../lecturas";
import T from "./textos.json";

const FOTO = T.equipo.imagen.src;
const TINTA = "#002e46";
const ROJO = "#c81e2b";

/** La bomba B de lado, con el motor a la izquierda. El anillo marca el rodamiento dañado. */
export const DeLado = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 660 158" className={className} aria-hidden="true">
    <defs>
      {[
        ["azul", "#8fc3e0", "#4d92bb", "#2a678c"],
        ["claro", "#ffffff", "#eef4f8", "#b9cad5"],
        ["gris", "#dbe5ec", "#a9bcc9", "#7d94a4"],
      ].map(([id, a, b, c]) => (
        <linearGradient key={id} id={`informe-${id}`} x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset=".45" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      ))}
    </defs>
    <g stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M2 148H658" />
      <path d="M18 128H612V144H18z" fill="#1d4a66" />
      <path d="M18 128H612" stroke="#4f7c97" strokeWidth="2" transform="translate(0 3.5)" />
      {/* flecha */}
      <path d="M200 76H520V90H200z" fill="url(#informe-gris)" />
      {/* motor */}
      <path d="M66 112h34v16H66zM166 112h34v16h-34z" fill="url(#informe-azul)" />
      <path d="M52 46H210V118H52z" fill="url(#informe-azul)" />
      <path d="M64 56H198M64 66H198M64 76H198M64 88H198M64 98H198M64 108H198" stroke="#1f567a" strokeWidth="2" />
      <path d="M52 46H38Q26 48 26 62V102Q26 116 38 118H52z" fill="url(#informe-azul)" />
      <path d="M210 48H222V116H210z" fill="url(#informe-azul)" />
      <path d="M98 26H164V46H98zM94 20H168V27H94z" fill="url(#informe-azul)" />
      {/* guarda del cople */}
      <path d="M246 108H290V128H246z" fill="url(#informe-gris)" />
      <path d="M240 62Q240 54 248 54H288Q296 54 296 62V112H240z" fill="url(#informe-claro)" />
      <path d="M252 66V90M262 66V90M274 66V90M284 66V90" stroke="#5d7889" strokeWidth="4.5" />
      {/* caja de rodamientos */}
      <path d="M392 104H440L448 128H384z" fill="url(#informe-gris)" />
      <path d="M326 62H366V104H326zM366 68H452V98H366zM452 60H494V106H452z" fill="url(#informe-claro)" />
      <path d="M402 62H418V68H402z" fill="url(#informe-gris)" />
      {/* bomba */}
      <path d="M522 114H566V128H522z" fill="url(#informe-gris)" />
      <path d="M524 10H566V34Q588 50 588 80Q588 122 548 122Q500 122 500 80Q500 46 524 38z" fill="url(#informe-claro)" />
      <circle cx="545" cy="81" r="25" fill="none" strokeWidth="2" opacity=".55" />
      <path d="M514 2H576V12H514z" fill="url(#informe-gris)" />
      <path d="M588 64H622V98H588z" fill="url(#informe-claro)" />
      <path d="M622 54H634V108H622zM636 54H648V108H636z" fill="url(#informe-gris)" />
      <path d="M648 66H658M648 96H658" />
    </g>
    <path d="M38 0V47M212 0V47M473 0V67" stroke={TINTA} strokeWidth="2.5" />
    {[[38, 51], [212, 51], [473, 71]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="4.5" fill={TINTA} stroke="#fff" strokeWidth="2" />
    ))}
    <path d="M352 0V54" stroke={ROJO} strokeWidth="4" />
    <path d="M352 110V158" stroke="#fff" strokeWidth="9" />
    <path d="M352 110V158" stroke={ROJO} strokeWidth="4" />
    <circle cx="352" cy="83" r="28" fill="none" stroke="#fff" strokeWidth="10" />
    <circle cx="352" cy="83" r="28" fill="none" stroke={ROJO} strokeWidth="5" />
  </svg>
);

/** Dónde cae cada punto medido sobre el dibujo, de izquierda a derecha. */
export const LUGAR = [38, 212, 352, 473].map((x) => `${(x / 660) * 100}%`);

/** La vibración de la bomba B: las tres anaranjadas no siguen el giro. */
export const Vibracion = () => (
  <svg viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
    {[25, 50, 75].map((y) => (
      <path key={y} d={`M0 ${y}H220`} stroke="#cbd9e2" vectorEffect="non-scaling-stroke" />
    ))}
    {RODAMIENTO.picos.map(([k, v]) => (
      <rect key={k} x={6 + k * 19.5} y={94 - v * 14.4} width="9" height={v * 14.4} fill={RODAMIENTO.marca.includes(k) ? "var(--color-secondary-dark)" : TINTA} />
    ))}
    <path d="M10 94H210" stroke={TINTA} strokeWidth="2" vectorEffect="non-scaling-stroke" />
  </svg>
);

export const Ultrasonido = () => (
  <svg viewBox={`0 -1.12 ${PUNTOS} 2.24`} preserveAspectRatio="none" aria-hidden="true">
    <path d={ONDA} fill="none" stroke={TINTA} strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </svg>
);

/** Del frío al calor, en ocho pasos parejos. */
const PALETA = ["#080829", "#1a0d6b", "#4a0d94", "#8c1a8c", "#cc3852", "#f27314", "#fcbf1a", "#fffab8"];
const canal = (i: number) => PALETA.map((c) => (parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3)).join(" ");

/** El mismo dibujo de la primera hoja en foto térmica: lo más caliente es el rodamiento. */
export const Termica = () => (
  <svg viewBox="96 200 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <filter id="informe-paleta" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={canal(0)} />
          <feFuncG type="table" tableValues={canal(1)} />
          <feFuncB type="table" tableValues={canal(2)} />
        </feComponentTransfer>
      </filter>
      <filter id="informe-tenue" colorInterpolationFilters="sRGB">
        <feColorMatrix values=".16 .16 .1 0 .06 .16 .16 .1 0 .06 .16 .16 .1 0 .06 0 0 0 1 0" />
      </filter>
      <radialGradient id="informe-calor">
        <stop offset="0" stopColor="#fff" />
        <stop offset=".25" stopColor="#fff" stopOpacity=".85" />
        <stop offset=".6" stopColor="#fff" stopOpacity=".32" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g filter="url(#informe-paleta)">
      <rect width="840" height="840" fill="#111" />
      <image href={FOTO} width="840" height="840" filter="url(#informe-tenue)" />
      <circle cx="292" cy="360" r="125" fill="url(#informe-calor)" />
    </g>
    <circle cx="292" cy="360" r="19" fill="none" stroke="#fff" strokeWidth="5" />
  </svg>
);

const vuelta = (n: number, r: number) => Array.from({ length: n }, (_, i) => [Math.cos((i * 2 * Math.PI) / n) * r, Math.sin((i * 2 * Math.PI) / n) * r].map((v) => +v.toFixed(2)));

/** Un dibujo por paso: la carga pasa de B a A, el rodamiento nuevo y el sensor otra vez en su punto. */
const PASOS = [
  <g key="a">
    <path d="M36 74V40Q36 26 50 26H112Q126 26 126 40V52" fill="none" stroke={TINTA} strokeWidth="15" />
    <path d="M36 74V40Q36 26 50 26H112Q126 26 126 40V52" fill="none" stroke="var(--secondary)" strokeWidth="9" />
    <path d="M108 48H144L126 70z" fill="var(--secondary)" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="36" cy="94" r="24" fill="#fff" stroke={TINTA} strokeWidth="3" />
    <circle cx="126" cy="94" r="24" fill={TINTA} />
    <g textAnchor="middle" fontSize="34" fontWeight="800">
      <text x="36" y="106" fill={TINTA}>B</text>
      <text x="126" y="106" fill="#fff">A</text>
    </g>
  </g>,
  <g key="b" transform="translate(81 60)" stroke={TINTA} strokeWidth="2.5">
    <circle r="50" fill="#dbe5ec" />
    <circle r="38" fill="#8ba4b4" />
    <circle r="26" fill="#eef4f8" />
    {vuelta(9, 32).map(([x, y]) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r="8.5" fill="#fff" />
        <circle cx={x - 2.6} cy={y - 2.6} r="1.6" fill="#fff" stroke="#9fb5c2" strokeWidth="1" />
      </g>
    ))}
    <circle r="16" fill="#fff" />
    <path d="M-34 -28A44 44 0 0 1 6 -43.6" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>,
  <g key="c" stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M22 78H140V112H22z" fill="#dbe5ec" />
    <path d="M22 90H140" stroke="#9fb5c2" />
    <path d="M58 68H104V78H58z" fill="#8ba4b4" />
    <path d="M62 34Q62 28 68 28H94Q100 28 100 34V68H62z" fill="#fff" />
    <path d="M70 40V60" stroke="#9fb5c2" strokeWidth="4" strokeLinecap="round" />
    <path d="M81 28V22Q81 10 94 10H156" fill="none" strokeWidth="7" strokeLinecap="round" />
    <path d="M44 40Q34 53 44 66M31 32Q16 53 31 74M118 40Q128 53 118 66M131 32Q146 53 131 74" fill="none" stroke="var(--color-secondary-dark)" strokeWidth="4" strokeLinecap="round" />
  </g>,
];

export const Paso = ({ n, className }: { n: number; className?: string }) => (
  <svg viewBox="0 0 162 120" className={className} aria-hidden="true">
    {PASOS[n]}
  </svg>
);
