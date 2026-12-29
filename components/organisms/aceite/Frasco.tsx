import type { CSSProperties, ReactNode } from "react";
import type { ClaveAceite } from "@/types/servicio";
import { AZUL } from "../balanceo/solidos";
import css from "./aceite.module.css";
import Jeringa from "./Jeringa";
import { Destello, Etiqueta, NARANJA, esparce, r1 } from "./piezas";

/**
 * El frasco de muestra. Es uno solo y cambia lo que trae: el color del aceite,
 * lo que flota y lo que se asienta. Detrás lleva una tarjeta con rayas, como se
 * mira una muestra a contraluz: si el aceite está claro, las rayas se ven.
 * Es un dibujo: los colores no son un diagnóstico.
 */

/** Por fuera y por dentro del vidrio. */
const VIDRIO = "M136 68V92C136 108 118 112 102 119C82 128 74 140 74 158V350Q74 376 102 380Q180 390 258 380Q286 376 286 350V158C286 140 278 128 258 119C242 112 224 108 224 92V68Z";
const DENTRO = "M143 70V94C143 113 124 118 106 126C89 134 81 144 81 160V348Q81 369 104 373Q180 382 256 373Q279 369 279 348V160C279 144 271 134 254 126C236 118 217 113 217 94V70Z";
/** Hasta dónde llega el aceite, y el medio ancho de su superficie. */
const NIVEL = 178;
const MEDIO = 99;
const RAYAS = [228, 268, 308];

/** Del nivel al fondo; `y` baja o sube el nivel. */
const cuerpo = (y = NIVEL) => `M81 ${y}A${MEDIO} 13 0 0 0 279 ${y}V390H81Z`;

interface Aceite {
  /** Al centro, donde pasa la luz, y en la orilla. */
  centro: string;
  orilla: string;
  arriba: string;
  opaco: number;
  /** Qué tanto se ven las rayas de atrás: 0 es nada. */
  rayas: number;
}

const AMBAR: Aceite = { centro: "#f3b445", orilla: "#c97a12", arriba: "#f9d081", opaco: 0.86, rayas: 0.62 };
const ACEITES: Record<Exclude<ClaveAceite, "gases">, Aceite> = {
  bien: AMBAR,
  particulas: { centro: "#dda03f", orilla: "#a9681a", arriba: "#ecc27a", opaco: 0.93, rayas: 0.2 },
  agua: { centro: "#ecdcb6", orilla: "#c9b283", arriba: "#f6ebcf", opaco: 1, rayas: 0 },
  metal: { ...AMBAR, rayas: 0.34 },
  oxidado: { centro: "#4a2814", orilla: "#22100a", arriba: "#6b3f22", opaco: 1, rayas: 0 },
  otro: { ...AMBAR, rayas: 0 },
  combustible: { centro: "#6d421c", orilla: "#3a200d", arriba: "#a8743a", opaco: 0.98, rayas: 0 },
};

/** Algo que baja desde la superficie hasta su lugar. */
const cae = (y: number, t: number, d: number, giro = 0): CSSProperties => ({ "--dy": `${r1(NIVEL - 8 - y)}px`, "--t": `${r1(t)}s`, "--d": `${r1(d)}s`, "--giro": `${Math.round(giro)}deg` }) as CSSProperties;

/* ---------- lo que trae cada uno ---------- */

function Polvo({ m }: { m: Mueve }) {
  const granos = esparce(46, 7, [94, 266], [200, 352]);
  return (
    <>
      <path className={m(css.asienta)} d="M81 366C100 352 122 358 142 351C166 343 190 352 212 347C236 343 258 354 279 361V392H81Z" fill="#4d3014" opacity=".92" />
      <path className={m(css.asienta)} d="M84 366C104 356 124 362 146 355C168 349 192 357 214 352C236 348 256 358 276 364" fill="none" stroke="#7d5427" strokeWidth="3" strokeLinecap="round" />
      {granos.map(([x, y, a, b], i) => {
        const r = 1.6 + a * a * 4.2;
        const tono = b > 0.55 ? "#022235" : "#4a2a10";
        return (
          <g key={i} className={m(css.cae)} style={cae(y, 1.6 + b * 1.4, a * 0.9, 240)}>
            {a > 0.55 ? <path d={`M${r1(x - r)} ${r1(y)}L${r1(x - r * 0.2)} ${r1(y - r)}L${r1(x + r)} ${r1(y - r * 0.3)}L${r1(x + r * 0.4)} ${r1(y + r * 0.9)}Z`} fill={tono} /> : <circle cx={x} cy={y} r={r1(r)} fill={tono} />}
          </g>
        );
      })}
    </>
  );
}

function Agua({ m, id }: { m: Mueve; id: string }) {
  const nube = esparce(8, 21, [100, 260], [205, 300]);
  const gotas = esparce(20, 12, [96, 264], [206, 318]);
  return (
    <>
      {nube.map(([x, y, a], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r1(22 + a * 26)} ry={r1(8 + a * 10)} fill="#fffaf0" opacity=".3" />
      ))}
      <g className={m(css.asienta)}>
        <path d="M81 334A99 9 0 0 0 279 334V392H81Z" fill={`url(#${id}-agua)`} />
        <ellipse cx="180" cy="334" rx="99" ry="9" fill="#c9e6f3" stroke="#fff" strokeWidth="1.6" />
      </g>
      {gotas.map(([x, y, a, b], i) => {
        const r = 3 + a * 5.5;
        return (
          <g key={i} className={m(css.cae)} style={cae(y, 1.4 + b * 1.4, a * 0.8)}>
            <circle cx={x} cy={y} r={r1(r)} fill="#d4ecf7" stroke="#7fb0cd" strokeWidth="1.4" />
            <circle cx={r1(x - r * 0.3)} cy={r1(y - r * 0.35)} r={r1(r * 0.28)} fill="#fff" />
          </g>
        );
      })}
    </>
  );
}

/** Astillas de metal, de 2 de ancho y centradas: se estiran al tamaño de cada una. */
const HOJUELAS = ["M-1 .3L-.4 -.9L.9 -.5L.4 .8Z", "M-1.1 -.2L.2 -.8L1.2 .1L.1 .3L-.5 .8Z", "M-.9 .7L.1 -1L1 .5Z", "M-1.3 .1L-.2 -.5L1.3 -.3L.6 .3L-.6 .5Z"];

function Metal({ m, id }: { m: Mueve; id: string }) {
  const sueltas = esparce(13, 34, [98, 262], [212, 336]);
  const fondo = esparce(9, 5, [98, 262], [356, 368]);
  return (
    <>
      {[...sueltas, ...fondo].map(([x, y, a, b], i) => {
        const k = 5.5 + a * 6.5;
        const plano = i >= sueltas.length ? 0.45 : 0.8;
        return (
          <g key={i} className={m(css.cae)} style={cae(y, 1.8 + b * 1.4, a * 0.8, b > 0.5 ? 320 : -320)}>
            <path
              transform={`translate(${x} ${y}) rotate(${Math.round((b - 0.5) * (plano < 0.5 ? 40 : 220))}) scale(${r1(k)} ${Math.round(k * plano * 100) / 100})`}
              d={HOJUELAS[i % HOJUELAS.length]}
              vectorEffect="non-scaling-stroke"
              fill={`url(#${id}-${i % 3 === 0 ? "cobre" : "acero"})`}
              stroke="#24333d"
              strokeWidth={m("si") ? 1.3 : 0.6}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
      <Destello en={[sueltas[2][0] + 6, sueltas[2][1] - 6]} k={1} className={m(css.destella)} />
      <Destello en={[sueltas[7][0] + 5, sueltas[7][1] - 5]} k={0.75} className={m(css.destella)} tarde />
    </>
  );
}

function Lodo({ m, id }: { m: Mueve; id: string }) {
  return (
    <>
      {/* empieza ámbar y se oscurece de arriba abajo */}
      {m("si") && <path className={css.seVa} d={cuerpo()} fill={`url(#${id}-antes)`} style={{ transformOrigin: "180px 392px" }} />}
      <path d="M81 344C98 332 116 342 138 336C160 329 176 341 200 335C226 328 250 342 279 332V392H81Z" fill={`url(#${id}-lodo)`} />
      <path d="M83 344C99 333 117 343 139 337C161 331 177 342 201 336C227 330 250 343 277 334" fill="none" stroke="#7c4c2a" strokeWidth="2.4" strokeLinecap="round" />
      {esparce(9, 15, [98, 262], [350, 368]).map(([x, y, a], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r1(5 + a * 9)} ry={r1(2 + a * 2.4)} fill="#0d0502" opacity=".6" />
      ))}
    </>
  );
}

/** El segundo aceite, que entró por arriba y no termina de mezclarse. */
function Mezcla({ m }: { m: Mueve }) {
  const borde = "M81 246C104 262 116 236 136 250C150 260 146 290 160 304C170 314 180 302 174 290C168 276 182 258 200 264C222 272 214 304 230 322C240 332 252 322 246 308C238 290 252 262 279 270";
  return (
    <g className={m(css.entra)}>
      <path d={`${borde}V${NIVEL}A${MEDIO} 13 0 0 1 81 ${NIVEL}Z`} fill="#9d3422" opacity=".94" />
      <path d={borde} fill="none" stroke="#6d1d10" strokeWidth="2.4" opacity=".55" />
      <path d="M96 214C122 230 146 206 170 222C196 238 220 212 264 230" fill="none" stroke="#d97a4a" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      {/* hilos que se desprenden y se van perdiendo */}
      <g fill="none" stroke="#9d3422" strokeLinecap="round">
        <path d="M112 262C104 282 122 292 113 312C108 324 114 334 122 336" strokeWidth="5" opacity=".6" />
        <path d="M160 304C164 322 150 330 156 348" strokeWidth="4" opacity=".5" />
        <path d="M236 326C240 340 226 346 214 344" strokeWidth="4.4" opacity=".55" />
        <path d="M266 272C274 292 258 304 264 324" strokeWidth="3.6" opacity=".4" />
      </g>
    </g>
  );
}

const DIBUJO: Partial<Record<ClaveAceite, (p: { m: Mueve; id: string }) => ReactNode>> = { particulas: Polvo, agua: Agua, metal: Metal, oxidado: Lodo, otro: Mezcla };

/** En chico nada se mueve: devuelve la clase solo si el dibujo es el grande. */
type Mueve = (clase: string) => string | undefined;

interface Props {
  caso: ClaveAceite;
  /** Sin texto, el dibujo acompaña y no se anuncia. */
  alt?: string;
  etiqueta?: string;
  /** Para la repisa del informe: sin tarjeta, sin etiqueta y quieto. */
  chico?: boolean;
  className?: string;
}

export default function Frasco({ caso, alt, etiqueta, chico = false, className = "" }: Props) {
  const id = `fr-${caso}${chico ? "-c" : ""}`;
  const m: Mueve = (clase) => (chico ? undefined : clase);
  const marco = { viewBox: chico ? "66 12 228 380" : "0 8 360 394", className: `block ${className}`, role: alt ? "img" : undefined, "aria-label": alt, "aria-hidden": alt ? undefined : true } as const;
  if (caso === "gases")
    return (
      <svg {...marco}>
        <Jeringa id={id} m={m} />
        {etiqueta && <Etiqueta en={[212, 112]} de={[226, 92]} texto={etiqueta} />}
      </svg>
    );

  const a = ACEITES[caso];
  const sube = caso === "combustible";
  const nivel = sube ? NIVEL - 17 : NIVEL;
  const Trae = DIBUJO[caso];
  return (
    <svg {...marco}>
      <defs>
        <linearGradient id={`${id}-aceite`} x1="0" x2="1">
          <stop offset="0" stopColor={a.orilla} />
          <stop offset=".2" stopColor={a.centro} />
          <stop offset=".62" stopColor={a.centro} />
          <stop offset="1" stopColor={a.orilla} />
        </linearGradient>
        <linearGradient id={`${id}-hondo`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={sube ? "#e8b266" : "#fff"} stopOpacity={sube ? 0.75 : 0.16} />
          <stop offset={sube ? 0.42 : 0.35} stopColor={sube ? "#e8b266" : "#fff"} stopOpacity="0" />
          <stop offset="1" stopColor="#1f0d02" stopOpacity=".26" />
        </linearGradient>
        <linearGradient id={`${id}-tapa`} x1="0" x2="1">
          <stop offset="0" stopColor="#00182a" />
          <stop offset=".28" stopColor="#2f6c8f" />
          <stop offset=".6" stopColor="#0b4362" />
          <stop offset="1" stopColor="#00182a" />
        </linearGradient>
        {caso === "agua" && (
          <linearGradient id={`${id}-agua`} x1="0" x2="1">
            <stop offset="0" stopColor="#5f9cbd" />
            <stop offset=".3" stopColor="#b9ddee" />
            <stop offset="1" stopColor="#5f9cbd" />
          </linearGradient>
        )}
        {caso === "oxidado" && (
          <>
            <linearGradient id={`${id}-lodo`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#341a0c" />
              <stop offset="1" stopColor="#0f0602" />
            </linearGradient>
            <linearGradient id={`${id}-antes`} x1="0" x2="1">
              <stop offset="0" stopColor={AMBAR.orilla} />
              <stop offset=".2" stopColor={AMBAR.centro} />
              <stop offset=".62" stopColor={AMBAR.centro} />
              <stop offset="1" stopColor={AMBAR.orilla} />
            </linearGradient>
          </>
        )}
        {caso === "metal" &&
          (
            [
              ["acero", "#ffffff", "#7c8c98"],
              ["cobre", "#ffd2a6", "#a94f1c"],
            ] as const
          ).map(([n, x, y]) => (
            <linearGradient key={n} id={`${id}-${n}`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor={x} />
              <stop offset="1" stopColor={y} />
            </linearGradient>
          ))}
        <clipPath id={`${id}-dentro`}>
          <path d={DENTRO} />
        </clipPath>
      </defs>

      {!chico && (
        <>
          {/* la tarjeta de atrás y la sombra en la mesa */}
          <rect x="22" y="196" width="316" height="184" rx="6" fill="#fff" />
          <path d={RAYAS.map((y) => `M44 ${y}H316`).join("")} stroke="#b9cbd8" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="180" cy="386" rx="146" ry="14" fill={AZUL} opacity=".14" />
        </>
      )}
      {/* la luz que pasa por el aceite cae en la mesa */}
      <ellipse cx="184" cy="387" rx="98" ry="8" fill={a.centro} opacity={a.rayas > 0 ? 0.55 : 0.25} />

      <path d={VIDRIO} fill="#f6fbfe" />
      <g clipPath={`url(#${id}-dentro)`}>
        {caso === "oxidado" && (
          /* el barniz que deja pegado arriba del nivel */
          <path d="M81 146C104 158 122 148 140 156C164 166 186 150 208 158C232 166 254 150 279 156V186H81Z" fill="#8a4d1f" opacity=".5" />
        )}
        <g className={sube ? m(css.sube) : undefined}>
          <path d={cuerpo(nivel)} fill={`url(#${id}-aceite)`} />
          {a.rayas > 0 && <path d={RAYAS.map((y) => `M81 ${y}H279`).join("")} stroke="#5c3206" strokeWidth="9" opacity={a.rayas} />}
          {a.rayas > 0 && <path d={cuerpo(nivel)} fill={`url(#${id}-aceite)`} opacity={a.opaco - 0.35} />}
          <path d={cuerpo(nivel)} fill={`url(#${id}-hondo)`} />
          {Trae && <Trae m={m} id={id} />}
          <g className={sube ? undefined : m(css.mece)}>
            <ellipse cx="180" cy={nivel} rx={MEDIO} ry="13" fill={caso === "otro" ? "#c4583d" : a.arriba} stroke={caso === "otro" ? "#7b2413" : a.orilla} strokeWidth="2.4" />
            <path d={`M104 ${nivel - 3}Q140 ${nivel - 10} 186 ${nivel - 9.5}`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          </g>
          {sube && (
            <g fill="none" stroke="#ffe3b3" strokeWidth="2.2">
              <ellipse className={m(css.onda)} cx="180" cy={nivel} rx="26" ry="3.6" />
              <ellipse className={m(css.onda)} cx="180" cy={nivel} rx="52" ry="7" opacity=".7" />
            </g>
          )}
        </g>
      </g>
      {sube && (
        <>
          {/* hasta dónde llegaba antes */}
          <path d="M83 191Q180 215 277 191" fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="8 7" />
          <path className={m(css.gotea)} d="M180 108C187 119 192 125 192 132A12 12 0 0 1 168 132C168 125 173 119 180 108Z" fill={NARANJA} stroke={AZUL} strokeWidth="2.4" />
        </>
      )}

      {/* el vidrio: contorno, grosor y reflejos */}
      <path d={DENTRO} fill="none" stroke={AZUL} strokeWidth="1.2" opacity=".35" />
      <path d={VIDRIO} fill="none" stroke={AZUL} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M97 164C97 152 102 145 113 139" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".85" />
      <path d="M97 186V322" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".55" />
      <path d="M113 194V262" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".38" />
      <path d="M268 190V340" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".34" />
      <path d="M112 366Q180 374 248 366" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".3" />

      {/* la tapa */}
      <path d="M131 74Q180 84 229 74V82Q180 92 131 82Z" fill="#d7e6ef" stroke={AZUL} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M122 30V64Q180 77 238 64V30Z" fill={`url(#${id}-tapa)`} stroke={AZUL} strokeWidth="3" strokeLinejoin="round" />
      <path d={[134, 145, 157, 169, 180, 191, 203, 215, 226].map((x) => `M${x} ${r1(43 - Math.abs(x - 180) / 14)}V${r1(66 - Math.abs(x - 180) / 9)}`).join("")} stroke="#00121f" strokeWidth="2.6" strokeLinecap="round" opacity=".55" />
      <ellipse cx="180" cy="30" rx="58" ry="10" fill="#1c5877" stroke={AZUL} strokeWidth="3" />
      <path d="M136 28Q156 22.5 182 22.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".55" />
      {etiqueta && <Etiqueta en={[214, 108]} de={[226, 86]} texto={etiqueta} />}
    </svg>
  );
}
