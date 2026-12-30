import type { ReactNode } from "react";
import { AZUL } from "../balanceo/solidos";
import { CONEXION, VENTANA, salida } from "./medidas";

/**
 * El transformador de la página, visto de frente: tanque, radiadores, boquillas
 * y conservador; con la ventana abierta se ven el núcleo, las bobinas y el
 * aceite. Se define una vez, en el servidor, y cada dibujo lo toma con <use>.
 */

const LINEA = { stroke: AZUL, strokeWidth: 1.5, strokeLinejoin: "round" } as const;
const FINA = { stroke: AZUL, strokeWidth: 0.9, strokeLinejoin: "round" } as const;
const u = (id: string) => `url(#gs-${id})`;
const CREMA = "#f3e6c4";
const BOBINAS = [250, 360, 470];

/** Degradado de lado a lado o, con `v`, de arriba a abajo. */
const Tinte = ({ id, v, t }: { id: string; v?: boolean; t: [number, string][] }) => (
  <linearGradient id={`gs-${id}`} x1="0" y1="0" x2={v ? 0 : 1} y2={v ? 1 : 0}>
    {t.map(([o, c]) => (
      <stop key={o} offset={o} stopColor={c} />
    ))}
  </linearGradient>
);

/* ---------- por fuera ---------- */

/** Boquilla de porcelana con sus faldones, parada en la tapa. */
function Boquilla({ x, y = 116, alto = 74 }: { x: number; y?: number; alto?: number }) {
  const n = 7;
  const paso = (alto - 6) / n;
  return (
    <>
      <path d={`M${x - 23} ${y - 12}V${y}Q${x} ${y + 9} ${x + 23} ${y}V${y - 12}Z`} fill={u("acero")} {...LINEA} />
      <ellipse cx={x} cy={y - 12} rx="23" ry="5.5" fill="#dfeaf2" {...LINEA} />
      <rect x={x - 9} y={y - 14 - alto} width="18" height={alto} fill={u("porcelana")} {...FINA} />
      {Array.from({ length: n }, (_, k) => {
        const [w, b] = [k % 2 ? 16.5 : 20, y - 17 - k * paso];
        return <path key={k} d={`M${x - w} ${b}Q${x} ${b + 7} ${x + w} ${b}L${x + 10} ${b - paso + 1}Q${x} ${b - paso + 4} ${x - 10} ${b - paso + 1}Z`} fill={u("porcelana")} {...FINA} />;
      })}
      <rect x={x - 5} y={y - 30 - alto} width="10" height="18" rx="2" fill={u("acero")} {...LINEA} />
      <path d={`M${x - 11} ${y - 18 - alto}Q${x} ${y - 11 - alto} ${x + 11} ${y - 18 - alto}V${y - 13 - alto}Q${x} ${y - 6 - alto} ${x - 11} ${y - 13 - alto}Z`} fill={u("acero")} {...FINA} />
    </>
  );
}

/** Llave de paso en el costado izquierdo. */
const Llave = ({ y }: { y: number }) => (
  <>
    <rect x="124" y={y - 9} width="10" height="18" fill={u("acero")} {...LINEA} />
    <rect x="112" y={y - 6} width="13" height="12" fill={u("laton")} {...LINEA} />
    <path d={`M118.5 ${y - 6}V${y - 13}M110 ${y - 14}H127`} stroke={AZUL} strokeWidth="4" strokeLinecap="round" />
  </>
);

/** Carátula sin marca: aguja y nada más. */
const Caratula = ({ x, y, giro }: { x: number; y: number; giro: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="11.5" fill="#fff" {...LINEA} strokeWidth="2.4" />
    <path d="M-7 3A7.6 7.6 0 0 1 7 3" fill="none" stroke="#7f9bae" strokeWidth="2" />
    <path d="M0 2V-7" stroke={AZUL} strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${giro})`} />
  </g>
);

function Fuera() {
  return (
    <>
      {/* conservador, atrás a la derecha */}
      <path d="M548 80V112M562 80V110M618 80V150M632 80V150" stroke={AZUL} strokeWidth="1" />
      <path d="M546 76H562V114H546zM616 76H632V152H616z" fill={u("marino")} {...LINEA} />
      <path d="M526 74V92H512V112" fill="none" stroke={AZUL} strokeWidth="9" />
      <path d="M526 74V92H512V112" fill="none" stroke="#a9c1d1" strokeWidth="6" />
      <rect x="503" y="93" width="18" height="13" rx="2" fill={u("acero")} {...LINEA} />
      <path d="M514 26H692V80H514Q504 80 504 53T514 26Z" fill={u("rollo")} {...LINEA} />
      <path d="M548 26Q540 53 548 80M650 26Q642 53 650 80" fill="none" {...FINA} opacity=".55" />
      <ellipse cx="692" cy="53" rx="10" ry="27" fill="#cfdee8" {...LINEA} />
      <ellipse cx="692" cy="53" rx="6" ry="17" fill="none" {...FINA} opacity=".6" />
      <Caratula x={598} y={54} giro={24} />

      {/* radiadores */}
      <rect x="578" y="150" width="128" height="13" rx="4" fill={u("tubo")} {...LINEA} />
      <rect x="578" y="378" width="128" height="13" rx="4" fill={u("tubo")} {...LINEA} />
      <rect x="607" y="150" width="96" height="244" fill="#12405c" />
      {Array.from({ length: 7 }, (_, k) => (
        <g key={k}>
          <rect x={604 + k * 14.6} y="142" width="12" height="258" rx="4.5" fill={u("aleta")} {...FINA} strokeWidth="1.2" />
          <path d={`M${610 + k * 14.6} 152V390`} stroke={AZUL} strokeWidth="1" opacity=".28" />
        </g>
      ))}

      {/* costado derecho y patines */}
      <path d="M578 132L598 118V398L578 412Z" fill="#5d8199" {...LINEA} />
      {[176, 484].map((x) => (
        <path key={x} d={`M${x} 418H${x + 60}V424H${x + 50}V434H${x + 62}V441H${x - 2}V434H${x + 10}V424H${x}Z`} fill={u("marino")} {...LINEA} />
      ))}
      <path d="M124 408H588V420H124Z" fill={u("viga")} {...LINEA} />

      {/* frente del tanque */}
      <path d="M134 132H578V408H134Z" fill={u("frente")} {...LINEA} />
      <path d="M134 132H578V144H134Z" fill="#0b3348" opacity=".16" />

      {/* tapa con tornillos */}
      <path d="M122 119L144 103H610L588 119Z" fill="#eaf2f7" {...LINEA} />
      <path d="M588 119L610 103V117L588 133Z" fill="#5d8199" {...LINEA} />
      <path d="M122 119H588V133H122Z" fill={u("viga")} {...LINEA} />
      {Array.from({ length: 19 }, (_, k) => (
        <rect key={k} x={132 + k * 24.6} y="122.5" width="7" height="7" rx="1.6" fill="#f4f9fc" {...FINA} />
      ))}
      {BOBINAS.map((x) => (
        <Boquilla key={x} x={x} />
      ))}
      <Llave y={182} />
      <Llave y={376} />
    </>
  );
}

/** Lo que lleva el frente cuando está cerrado. */
const Cerrado = () => (
  <>
    <path d="M140 262H572V273H140Z" fill={u("viga")} {...FINA} />
    {[196, 300, 406, 510].map((x) => (
      <rect key={x} x={x} y="142" width="13" height="266" fill={u("costilla")} {...FINA} />
    ))}
    <rect x="328" y="180" width="58" height="38" rx="2" fill="#f7fafc" {...LINEA} />
    <path d="M336 190H378M336 198H370M336 206H374" stroke="#9fb6c5" strokeWidth="2.4" />
    <Caratula x={546} y={176} giro={-30} />
    <Caratula x={546} y={208} giro={18} />
    {/* toma de muestra, abajo al frente */}
    <circle cx="246" cy="382" r="11" fill={u("acero")} {...LINEA} />
    <circle cx="246" cy="382" r="5" fill={u("laton")} {...LINEA} />
  </>
);

/* ---------- por dentro ---------- */

const TAPA_BOBINA = 268;
const FONDO_BOBINA = 362;

/** Pierna del núcleo: láminas de pie entre el yugo y la boca de una bobina. */
const Pierna = ({ x, ancho, de, a, hondo }: { x: number; ancho: number; de: number; a: number; hondo: number }) => (
  <>
    <path d={`M${x - ancho / 2} ${de}V${a}Q${x} ${a + hondo * 2} ${x + ancho / 2} ${a}V${de}Z`} fill={u("pierna")} {...LINEA} />
    <path d={Array.from({ length: Math.floor(ancho / 5) - 1 }, (_, k) => `M${x - ancho / 2 + 5 + k * 5} ${de}V${a + hondo * 0.6}`).join("")} stroke={AZUL} strokeWidth=".7" opacity=".45" />
  </>
);

/** Bobina de discos de cobre, con sus calzas de cartón. */
function Bobina({ x }: { x: number }) {
  const [w, n] = [47, 11];
  const paso = (FONDO_BOBINA - TAPA_BOBINA - 6) / n;
  return (
    <>
      <path d={`M${x - w} ${FONDO_BOBINA - 4}V${FONDO_BOBINA + 3}Q${x} ${FONDO_BOBINA + 17} ${x + w} ${FONDO_BOBINA + 3}V${FONDO_BOBINA - 4}Z`} fill={CREMA} {...FINA} />
      <path d={`M${x - w + 4} ${TAPA_BOBINA}V${FONDO_BOBINA - 2}Q${x} ${FONDO_BOBINA + 11} ${x + w - 4} ${FONDO_BOBINA - 2}V${TAPA_BOBINA}Z`} fill="#4a1f0d" />
      {Array.from({ length: n }, (_, k) => {
        const y = TAPA_BOBINA + 4 + k * paso;
        return <path key={k} d={`M${x - w} ${y}Q${x} ${y + 13} ${x + w} ${y}V${y + 6.4}Q${x} ${y + 19.4} ${x - w} ${y + 6.4}Z`} fill={u("cobre")} stroke="#4a1f0d" strokeWidth=".8" />;
      })}
      {[-28, 0, 28].map((d) => (
        <path key={d} d={`M${x + d - 2.6} ${TAPA_BOBINA + 6 + (d ? 3.5 : 6)}V${FONDO_BOBINA + (d ? 5 : 8)}h5.2V${TAPA_BOBINA + 6 + (d ? 3.5 : 6)}Z`} fill={CREMA} stroke="#7a5a2a" strokeWidth=".7" />
      ))}
      {/* tapa de cartón, la boca de la bobina y la pierna del núcleo, que sale de ahí al yugo de arriba */}
      <path d={`M${x - w} ${TAPA_BOBINA - 4}V${TAPA_BOBINA + 3}Q${x} ${TAPA_BOBINA + 17} ${x + w} ${TAPA_BOBINA + 3}V${TAPA_BOBINA - 4}Z`} fill={CREMA} {...FINA} />
      <ellipse cx={x} cy={TAPA_BOBINA - 4} rx={w} ry="8.6" fill="#fbf2da" {...FINA} />
      <ellipse cx={x} cy={TAPA_BOBINA - 4.4} rx="33" ry="6" fill={u("cobre")} stroke="#4a1f0d" strokeWidth=".8" />
      <ellipse cx={x} cy={TAPA_BOBINA - 4.8} rx="25" ry="4.4" fill="#4a1f0d" {...FINA} />
      <Pierna x={x} ancho={34} de={250} a={TAPA_BOBINA - 4} hondo={3.4} />
    </>
  );
}

/** Yugo del núcleo: láminas de acero apretadas por una viga con tornillos. */
const Yugo = ({ y }: { y: number }) => (
  <>
    <path d={`M192 ${y}L202 ${y - 7}H530L520 ${y}Z`} fill="#c9d8e2" {...FINA} />
    <path d={`M520 ${y}L530 ${y - 7}V${y + 25}L520 ${y + 32}Z`} fill="#47697f" {...FINA} />
    <rect x="192" y={y} width="328" height="32" fill={u("nucleo")} {...LINEA} />
    <path d={Array.from({ length: 9 }, (_, k) => `M193 ${y + 3.4 + k * 3.3}H519`).join("")} stroke={AZUL} strokeWidth=".7" opacity=".42" />
    <rect x="184" y={y + 10} width="344" height="14" rx="1.5" fill={u("marino")} {...LINEA} />
    {[200, 305, 415, 512].map((x) => (
      <circle key={x} cx={x} cy={y + 17} r="4" fill="#dce8f0" {...FINA} />
    ))}
  </>
);

/** Salida forrada de papel, por el camino que se le dé. */
const Salida = ({ d }: { d: string }) => (
  <g fill="none">
    <path d={d} stroke={AZUL} strokeWidth="13.6" />
    <path d={d} stroke="#d9c48d" strokeWidth="11.8" />
    <path d={d} stroke="#fbf2da" strokeWidth="5.6" />
    <path d={d} stroke="#8a6d3a" strokeWidth="11.8" strokeDasharray="1 5.6" opacity=".7" />
  </g>
);

/** La unión de una salida con su boquilla: dos placas con dos tornillos. `placa` es su color. */
function Conexion({ x, placa, orilla = AZUL }: { x: number; placa: string; orilla?: string }) {
  const y = CONEXION[1];
  return (
    <g stroke={orilla} strokeWidth="1.6" strokeLinejoin="round">
      <rect x={x - 13} y={y - 21} width="26" height="25" rx="2" fill={placa} />
      <rect x={x - 18} y={y - 8} width="36" height="25" rx="2" fill={placa} />
      {[-9, 9].map((d) => (
        <path key={d} d={`M${x + d - 5} ${y + 4.5}l2.5 -4.4h5l2.5 4.4l-2.5 4.4h-5z`} fill="#fff" fillOpacity=".72" strokeWidth="1.2" />
      ))}
    </g>
  );
}

function Dentro() {
  const { x, y, w, h } = VENTANA;
  return (
    <>
      {/* el canto de la lámina cortada */}
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx="12" fill={u("canto")} {...LINEA} strokeWidth="2" />
      <path d={Array.from({ length: 34 }, (_, k) => `M${x - 4 + k * 11.4} ${y - 1}l8 -8M${x - 4 + k * 11.4} ${y + h + 9}l8 -8`).join("") + Array.from({ length: 21 }, (_, k) => `M${x - 9} ${y + 12 + k * 11.2}l8 -8M${x + w + 1} ${y + 12 + k * 11.2}l8 -8`).join("")} stroke={AZUL} strokeWidth="1" opacity=".5" />
      <g clipPath="url(#gs-hueco)">
        <rect x={x} y={y} width={w} height={h} fill={u("aceite")} />
        <rect x={x} y={y} width={w} height={h} fill={u("luz")} />
        <Yugo y={218} />
        <Yugo y={364} />
        {BOBINAS.map((b) => (
          <g key={b}>
            <path d={`M${b - 11} ${y - 4}H${b + 11}L${b + 7} ${y + 13}H${b - 7}Z`} fill={u("porcelana")} {...FINA} />
            <Bobina x={b} />
            <Salida d={`M${b} ${y + 12}V${CONEXION[1] - 14}`} />
            <Salida d={salida(b)} />
            {b !== CONEXION[0] && <Conexion x={b} placa={u("placa")} />}
          </g>
        ))}
        {/* el aceite tiñe todo lo que tapa */}
        <rect x={x} y={y} width={w} height={h} fill="#f2c14a" opacity=".12" />
        <path d={`M${x} ${y}H${x + w}V${y + 12}Q${x + w / 2} ${y + 7} ${x + 9} ${y + 12}V${y + h}H${x}Z`} fill={AZUL} opacity=".2" />
      </g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="none" {...LINEA} strokeWidth="2.4" />
    </>
  );
}

/* ---------- lo que se le conecta ---------- */

/** El monitor: gabinete genérico sobre su base, con dos tubos a las llaves del tanque. */
function Monitor() {
  const tubos = "M103 262H108V182H113M103 312H108V376H113";
  return (
    <>
      <path d={tubos} fill="none" stroke={AZUL} strokeWidth="7" strokeLinejoin="round" />
      <path d={tubos} fill="none" stroke="#d6e3eb" strokeWidth="3.8" strokeLinejoin="round" />
      <path d="M34 334H42V436H34zM76 334H84V436H76zM42 384H76V391H42z" fill={u("marino")} {...LINEA} />
      <path d="M22 434H96V441H22z" fill={u("marino")} {...LINEA} />
      <path d="M22 236L33 227H104L93 236Z" fill="#fff" {...LINEA} />
      <path d="M93 236L104 227V327L93 336Z" fill="#8fabbd" {...LINEA} />
      <rect x="22" y="236" width="71" height="100" rx="2" fill={u("gabinete")} {...LINEA} />
      <rect x="27.5" y="241.5" width="60" height="89" rx="2" fill="none" {...FINA} opacity=".6" />
      <path d="M27.5 304H87.5V330.5H27.5Z" fill="var(--secondary)" {...FINA} />
      <path d="M36 312H70M36 317.4H70M36 322.8H70" stroke={AZUL} strokeWidth="2" strokeLinecap="round" />
      <path d="M81 280V292" stroke={AZUL} strokeWidth="3.4" strokeLinecap="round" />
    </>
  );
}

/** La muestra, ampliada en un círculo: la jeringa que se llena en la toma del frente. */
function Jeringa() {
  const [cx, cy, r] = [412, 312, 86];
  return (
    <>
      {/* de la toma al círculo */}
      <path d={`M240 366L${cx - 34} ${cy - 79}M252 397L${cx - 26} ${cy + 82}`} stroke={AZUL} strokeWidth="2.6" />
      <circle cx="246" cy="382" r="17" fill="none" stroke="#fff" strokeWidth="7" />
      <circle cx="246" cy="382" r="17" fill="none" stroke={AZUL} strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={AZUL} strokeWidth="3.4" />
      <g transform={`translate(${cx + 2} ${cy - 2}) rotate(-34) scale(.6) translate(-417 -338)`}>
        <path d="M288 338H272" stroke={AZUL} strokeWidth="11" strokeLinecap="round" />
        <path d="M288 338H272" stroke="#f0cd6a" strokeWidth="6" strokeLinecap="round" />
        <path d="M286 332H302V344H286Z" fill="#e8f1f6" {...LINEA} />
        <rect x="396" y="319" width="126" height="38" fill={u("vidrio")} {...LINEA} strokeWidth="2.6" />
        <rect x="520" y="306" width="12" height="64" rx="4" fill={u("vidrio")} {...LINEA} strokeWidth="2.6" />
        <rect x="302" y="306" width="170" height="64" rx="7" fill="#f6fbfe" />
        <rect x="306" y="310" width="98" height="56" rx="4" fill={u("aceite2")} />
        <rect x="404" y="310" width="16" height="56" rx="2" fill={u("marino")} {...LINEA} />
        <path d={Array.from({ length: 8 }, (_, k) => `M${318 + k * 18} 366v${k % 2 ? -10 : -17}`).join("")} stroke={AZUL} strokeWidth="3" />
        <path d="M312 319H462" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        <rect x="302" y="306" width="170" height="64" rx="7" fill="none" {...LINEA} strokeWidth="3.4" />
        <rect x="468" y="290" width="12" height="96" rx="5" fill={u("vidrio")} {...LINEA} strokeWidth="2.6" />
      </g>
    </>
  );
}

/** Transformador seco: núcleo y tres bobinas encapsuladas a la vista. */
function Seco() {
  return (
    <>
      <path d="M120 420H600V432H120Z" fill={u("viga")} {...LINEA} />
      {[150, 520].map((x) => (
        <rect key={x} x={x} y="430" width="50" height="11" fill={u("marino")} {...LINEA} />
      ))}
      {[[74, 128], [376, 422]].map(([a, b]) => (
        <g key={a}>
          <path d={`M124 ${a}L142 ${a - 13}H614L596 ${a}Z`} fill="#d5e2ea" {...LINEA} />
          <path d={`M596 ${a}L614 ${a - 13}V${b - 13}L596 ${b}Z`} fill="#47697f" {...LINEA} />
          <rect x="124" y={a} width="472" height={b - a} fill={u("nucleo")} {...LINEA} />
          <path d={Array.from({ length: Math.floor((b - a) / 5) - 1 }, (_, k) => `M125 ${a + 5 + k * 5}H595`).join("")} stroke={AZUL} strokeWidth=".8" opacity=".4" />
          <rect x="112" y={(a + b) / 2 - 9} width="496" height="18" fill={u("marino")} {...LINEA} />
        </g>
      ))}
      {[200, 360, 520].map((x) => (
        <g key={x}>
          <path d={`M${x - 68} 146V372Q${x} 398 ${x + 68} 372V146Z`} fill={u("resina")} {...LINEA} strokeWidth="2" />
          <path d={[196, 246, 296, 346].map((y) => `M${x - 68} ${y}Q${x} ${y + 26} ${x + 68} ${y}`).join("")} fill="none" stroke="#5b2415" strokeWidth="2.4" opacity=".5" />
          <ellipse cx={x} cy="146" rx="68" ry="15" fill="#d58a6c" {...LINEA} strokeWidth="2" />
          <ellipse cx={x} cy="145" rx="45" ry="9.4" fill="#0f3a53" {...FINA} />
          <Pierna x={x} ancho={54} de={128} a={143} hondo={4} />
          <path d={`M${x} 206V330`} stroke="#5b2415" strokeWidth="13" strokeLinecap="round" />
          <path d={`M${x} 206V330`} stroke="#e7a98f" strokeWidth="8" strokeLinecap="round" />
          {[214, 322].map((y) => (
            <circle key={y} cx={x} cy={y} r="8" fill={u("laton")} {...LINEA} />
          ))}
        </g>
      ))}
    </>
  );
}

const PIEZAS: Record<string, ReactNode> = { fuera: <Fuera />, cerrado: <Cerrado />, dentro: <Dentro />, monitor: <Monitor />, jeringa: <Jeringa />, seco: <Seco /> };

/** Va una vez en la página, antes del primer dibujo. */
export function Surtido() {
  const { x, y, w, h } = VENTANA;
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <Tinte id="acero" t={[[0, "#6f91a6"], [0.28, "#f6fafc"], [0.6, "#b2c8d6"], [1, "#4b6e85"]]} />
        <Tinte id="porcelana" t={[[0, "#7d93a3"], [0.3, "#ffffff"], [0.62, "#cddae3"], [1, "#5b7789"]]} />
        <Tinte id="rollo" v t={[[0, "#c2d4df"], [0.22, "#ffffff"], [0.58, "#a5bfcf"], [1, "#4b6e85"]]} />
        <Tinte id="tubo" v t={[[0, "#9db8c9"], [0.3, "#eef5f9"], [1, "#44677e"]]} />
        <Tinte id="aleta" t={[[0, "#eaf2f7"], [0.4, "#bccfdb"], [1, "#5b7f96"]]} />
        <Tinte id="frente" v t={[[0, "#d5e3ec"], [0.45, "#b6cbd8"], [1, "#86a4b7"]]} />
        <Tinte id="viga" v t={[[0, "#f0f6fa"], [0.5, "#b4c9d6"], [1, "#6d8fa4"]]} />
        <Tinte id="costilla" t={[[0, "#f3f8fb"], [0.35, "#c3d5e0"], [1, "#6d8fa4"]]} />
        <Tinte id="marino" v t={[[0, "#5f8ca8"], [0.5, "#24546f"], [1, "#0b344b"]]} />
        <Tinte id="laton" v t={[[0, "#fbe7ae"], [0.5, "#d9aa45"], [1, "#8a6420"]]} />
        <Tinte id="canto" v t={[[0, "#ffffff"], [1, "#d5e2ea"]]} />
        <Tinte id="nucleo" v t={[[0, "#b5c8d4"], [0.5, "#8ba6b7"], [1, "#5f7f94"]]} />
        <Tinte id="pierna" t={[[0, "#6d8da1"], [0.35, "#c3d3dd"], [1, "#5f7f94"]]} />
        <Tinte id="placa" v t={[[0, "#f2f7fa"], [1, "#9cb4c3"]]} />
        <Tinte id="gabinete" t={[[0, "#ffffff"], [1, "#d3e0e9"]]} />
        <Tinte id="vidrio" v t={[[0, "#c9dbe6"], [0.3, "#ffffff"], [1, "#b3cad8"]]} />
        <Tinte id="aceite2" v t={[[0, "#e0b84a"], [0.3, "#fbeaa6"], [1, "#d3a636"]]} />
        <Tinte id="resina" t={[[0, "#7d3520"], [0.28, "#dc9172"], [0.6, "#ae5538"], [1, "#6a2916"]]} />
        <linearGradient id="gs-cobre" x1="0" x2="1">
          <stop offset="0" stopColor="#6b2f14" />
          <stop offset=".27" stopColor="#e9ab7c" />
          <stop offset=".6" stopColor="#ae6034" />
          <stop offset="1" stopColor="#5c260f" />
        </linearGradient>
        <linearGradient id="gs-aceite" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf0c0" />
          <stop offset=".55" stopColor="#f7dd90" />
          <stop offset="1" stopColor="#e3b95a" />
        </linearGradient>
        <radialGradient id="gs-luz" cx=".5" cy=".18" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {/* el halo de la conexión: tibio y al rojo */}
        {[["#ff8a00", "#ffa42a"], ["#ff3b1a", "#ff5a1f"]].map(([a, b], i) => (
          <radialGradient key={a} id={`gs-brasa${i + 1}`}>
            <stop offset="0" stopColor={a} stopOpacity=".95" />
            <stop offset=".45" stopColor={b} stopOpacity=".55" />
            <stop offset="1" stopColor="#ffb648" stopOpacity="0" />
          </radialGradient>
        ))}
        <clipPath id="gs-hueco">
          <rect x={x} y={y} width={w} height={h} rx="6" />
        </clipPath>
        {Object.entries(PIEZAS).map(([id, pieza]) => (
          <g key={id} id={`gs-${id}`}>
            {pieza}
          </g>
        ))}
      </defs>
    </svg>
  );
}
