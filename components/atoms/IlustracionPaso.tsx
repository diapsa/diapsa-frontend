import type { FlujoPaso } from "@/types/servicio";

/**
 * IlustracionPaso
 * El dibujo de cada paso del diagnóstico remoto, sobre el mismo ejemplo de
 * toda la página: el motor de un ventilador con un rodamiento dañado. Los
 * dos últimos (banda y robot) son del robot de inspección para bandas.
 * Se dibujan a mano en SVG, como los demás diagramas del sitio, y se mueven
 * con CSS (globals.css, clases paso-*); con prefers-reduced-motion quedan
 * quietos.
 */

type Clave = NonNullable<FlujoPaso["ilustracion"]>;

const BLANCO = "#ffffff";
const NARANJA = "#fc9f01";
const ROJO = "#f87171";
const VERDE = "#34d399";

/** Un especialista pone la lupa en la tendencia que cruzó el límite. */
function Revision() {
  return (
    <>
      <rect x="0" y="0" width="200" height="50" fill={ROJO} opacity="0.07" />
      <line x1="0" x2="200" y1="50" y2="50" stroke={ROJO} strokeOpacity="0.65" strokeDasharray="5 5" />
      {[78, 104].map((y) => (
        <line key={y} x1="0" x2="200" y1={y} y2={y} stroke={BLANCO} strokeOpacity="0.07" />
      ))}
      <path
        className="paso-trazo"
        pathLength={1}
        d="M10,104 L32,100 L52,103 L72,97 L92,88 L110,74 L126,56 L140,40"
        fill="none"
        stroke={BLANCO}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="140" cy="40" r="5" fill={ROJO} />
      {/* La lupa */}
      <g className="paso-flota">
        <circle cx="140" cy="40" r="21" fill={BLANCO} fillOpacity="0.08" stroke={BLANCO} strokeWidth="3" />
        <line x1="155" y1="55" x2="172" y2="72" stroke={BLANCO} strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* A cualquier hora */}
      <rect x="10" y="10" width="42" height="18" rx="9" fill={NARANJA} />
      <text x="31" y="23" textAnchor="middle" fontSize="11" fontWeight="800" fill="#002e46">
        24/7
      </text>
    </>
  );
}

/** El aviso llega al teléfono ya con qué es y qué hacer. */
function Aviso() {
  return (
    <>
      {/* Ondas del aviso */}
      {[0, 1].map((i) => (
        <g key={i} className="paso-onda" style={{ animationDelay: `${i * 0.6}s` }}>
          <path d="M56,34 a26,26 0 0 0 0,40" fill="none" stroke={NARANJA} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M144,34 a26,26 0 0 1 0,40" fill="none" stroke={NARANJA} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
      {/* El teléfono */}
      <rect x="68" y="10" width="64" height="110" rx="11" fill="#002238" stroke={BLANCO} strokeWidth="2.5" />
      <rect x="90" y="15" width="20" height="4" rx="2" fill={BLANCO} fillOpacity="0.5" />
      {/* La alerta */}
      <rect x="74" y="28" width="52" height="62" rx="5" fill={BLANCO} />
      <rect x="79" y="33" width="20" height="7" rx="3.5" fill={ROJO} />
      <rect x="79" y="45" width="42" height="4" rx="2" fill="#002e46" fillOpacity="0.75" />
      <rect x="79" y="52" width="30" height="4" rx="2" fill="#002e46" fillOpacity="0.3" />
      {[63, 72, 81].map((y, i) => (
        <g key={y}>
          <circle cx="82" cy={y} r="3" fill={NARANJA} />
          <rect x="88" y={y - 2} width={[32, 26, 30][i]} height="4" rx="2" fill="#002e46" fillOpacity="0.35" />
        </g>
      ))}
      {/* Llamada */}
      <circle className="paso-late" cx="100" cy="104" r="8" fill={VERDE} />
      <path d="M96.5,101 c0,4 3,7 7,7" fill="none" stroke="#002238" strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

/** El motor del ejemplo, de perfil: se usa en el paso de diagnóstico en sitio. */
function Motor() {
  return (
    <>
      {/* Base y patas */}
      <rect x="22" y="100" width="104" height="6" rx="2" fill={BLANCO} fillOpacity="0.35" />
      <rect x="34" y="92" width="14" height="8" fill={BLANCO} fillOpacity="0.55" />
      <rect x="82" y="92" width="14" height="8" fill={BLANCO} fillOpacity="0.55" />
      {/* Tapa del ventilador de enfriamiento */}
      <rect x="22" y="52" width="12" height="38" rx="4" fill={BLANCO} fillOpacity="0.25" stroke={BLANCO} strokeWidth="2" />
      {/* Carcasa con aletas */}
      <rect x="34" y="48" width="66" height="46" rx="6" fill={BLANCO} fillOpacity="0.1" stroke={BLANCO} strokeWidth="2.5" />
      {[44, 52, 60, 68, 76, 84, 92].map((x) => (
        <line key={x} x1={x} x2={x} y1="53" y2="89" stroke={BLANCO} strokeOpacity="0.35" strokeWidth="2" />
      ))}
      {/* Caja de conexiones */}
      <rect x="54" y="38" width="22" height="10" rx="2" fill={BLANCO} fillOpacity="0.3" stroke={BLANCO} strokeWidth="2" />
      {/* Tapa del lado acople, flecha y cople */}
      <rect x="100" y="54" width="10" height="34" rx="3" fill={BLANCO} fillOpacity="0.25" stroke={BLANCO} strokeWidth="2" />
      <rect x="110" y="67" width="20" height="8" fill={BLANCO} fillOpacity="0.8" />
      <rect x="128" y="60" width="9" height="22" rx="2" fill={NARANJA} />
    </>
  );
}

/** En la máquina: el rodamiento que avisó, medido con otra técnica. */
function Sitio() {
  return (
    <>
      <Motor />
      {/* El rodamiento del lado acople */}
      <circle className="paso-late" cx="105" cy="71" r="8" fill={ROJO} fillOpacity="0.9" />
      {[0, 1].map((i) => (
        <circle key={i} className="paso-onda" style={{ animationDelay: `${i * 0.7}s` }} cx="105" cy="71" r="17" fill="none" stroke={ROJO} strokeWidth="2" />
      ))}
      {/* El detector de ultrasonido, en la mano del analista */}
      <g className="paso-flota">
        <line x1="150" y1="42" x2="118" y2="62" stroke={NARANJA} strokeWidth="2" strokeDasharray="4 4" />
        <g transform="rotate(-32 164 30)">
          <rect x="146" y="20" width="36" height="20" rx="5" fill="#002238" stroke={BLANCO} strokeWidth="2.5" />
          <rect x="151" y="25" width="14" height="10" rx="2" fill={NARANJA} />
          <circle cx="174" cy="30" r="3" fill={BLANCO} fillOpacity="0.7" />
          <rect x="160" y="40" width="10" height="16" rx="3" fill="#002238" stroke={BLANCO} strokeWidth="2.5" />
        </g>
      </g>
    </>
  );
}

/** Las acciones acordadas, una por una, hasta que se hacen. */
function Seguimiento() {
  return (
    <>
      <rect x="58" y="16" width="84" height="104" rx="8" fill={BLANCO} fillOpacity="0.08" stroke={BLANCO} strokeWidth="2.5" />
      <rect x="84" y="9" width="32" height="14" rx="5" fill={NARANJA} />
      {[42, 66, 90].map((y, i) => {
        const hecha = i < 2;
        return (
          <g key={y}>
            {hecha ? (
              <>
                <rect x="70" y={y} width="14" height="14" rx="4" fill={VERDE} />
                <path d={`M73.5,${y + 7} l3,3 l5,-6`} fill="none" stroke="#002238" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <>
                <rect x="70" y={y} width="14" height="14" rx="4" fill="none" stroke={NARANJA} strokeWidth="2.5" />
                <rect className="paso-late" x="74" y={y + 4} width="6" height="6" rx="1.5" fill={NARANJA} />
              </>
            )}
            <rect x="92" y={y + 2} width={[38, 30, 36][i]} height="4" rx="2" fill={BLANCO} fillOpacity={hecha ? 0.45 : 0.9} />
            <rect x="92" y={y + 9} width={[24, 34, 20][i]} height="3" rx="1.5" fill={BLANCO} fillOpacity="0.25" />
          </g>
        );
      })}
      {/* La llave de quien hace el trabajo */}
      <g className="paso-flota" transform="rotate(38 164 84)">
        <rect x="160" y="70" width="8" height="34" rx="3" fill={BLANCO} fillOpacity="0.85" />
        <path d="M154,62 a10,10 0 1 0 20,0 l-5,0 l0,6 l-10,0 l0,-6 z" fill={BLANCO} fillOpacity="0.85" />
      </g>
    </>
  );
}

/** Los datos del sensor, antes y después de la corrección. */
function Cierre() {
  const antes = [40, 52, 60, 66];
  const despues = [24, 22, 23];
  return (
    <>
      <line x1="14" x2="186" y1="112" y2="112" stroke={BLANCO} strokeOpacity="0.3" strokeWidth="2" />
      <line x1="14" x2="186" y1="64" y2="64" stroke={ROJO} strokeOpacity="0.6" strokeDasharray="5 5" />
      {antes.map((h, i) => (
        <rect key={i} className="paso-crece" style={{ animationDelay: `${i * 0.12}s` }} x={20 + i * 19} y={112 - h} width="14" height={h} rx="2" fill={BLANCO} fillOpacity="0.5" />
      ))}
      {/* El día de la corrección */}
      <line x1="103" x2="103" y1="26" y2="112" stroke={NARANJA} strokeWidth="2.5" />
      {despues.map((h, i) => (
        <rect key={i} className="paso-crece" style={{ animationDelay: `${0.7 + i * 0.12}s` }} x={113 + i * 19} y={112 - h} width="14" height={h} rx="2" fill={VERDE} />
      ))}
      {/* Comprobado */}
      <g className="paso-late">
        <circle cx="158" cy="38" r="16" fill={VERDE} />
        <path d="M150,38 l6,6 l10,-12" fill="none" stroke="#002238" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

/** La banda de punta a punta: lo que se levanta antes de proponer el riel. */
function Banda() {
  return (
    <>
      {/* La longitud que se mide */}
      <line x1="30" x2="170" y1="24" y2="24" stroke={NARANJA} strokeWidth="2" />
      {[30, 170].map((x) => (
        <line key={x} x1={x} x2={x} y1="17" y2="31" stroke={NARANJA} strokeWidth="2" strokeLinecap="round" />
      ))}
      {[65, 100, 135].map((x) => (
        <line key={x} x1={x} x2={x} y1="20" y2="28" stroke={NARANJA} strokeOpacity="0.7" strokeWidth="1.5" />
      ))}
      {/* Apoyos */}
      <line x1="58" y1="92" x2="52" y2="122" stroke={BLANCO} strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
      <line x1="142" y1="92" x2="148" y2="122" stroke={BLANCO} strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
      {/* El material */}
      <path d="M52,56 q10,-13 22,-8 q10,-9 21,0 q9,-7 19,0 q10,-6 20,8 z" fill={NARANJA} fillOpacity="0.55" />
      {/* La banda y su retorno */}
      <line x1="30" x2="170" y1="58" y2="58" stroke={BLANCO} strokeWidth="4" />
      <line x1="30" x2="170" y1="92" y2="92" stroke={BLANCO} strokeOpacity="0.5" strokeWidth="3" />
      {/* Rodillos */}
      {[65, 100, 135].map((x) => (
        <circle key={x} cx={x} cy="66" r="5.5" fill="#002238" stroke={BLANCO} strokeWidth="2" />
      ))}
      <circle cx="100" cy="97" r="3.5" fill="#002238" stroke={BLANCO} strokeOpacity="0.6" strokeWidth="1.5" />
      {/* Las poleas, que son puntos a vigilar */}
      {[30, 170].map((x, i) => (
        <g key={x}>
          <circle className="paso-onda" style={{ animationDelay: `${i * 0.9}s` }} cx={x} cy="75" r="22" fill="none" stroke={NARANJA} strokeWidth="2" />
          <circle cx={x} cy="75" r="17" fill="#002238" stroke={BLANCO} strokeWidth="3" />
          <circle cx={x} cy="75" r="3.5" fill={NARANJA} />
        </g>
      ))}
    </>
  );
}

/** El robot en su riel, de ronda sobre los rodillos. */
function Robot() {
  return (
    <>
      {/* El riel */}
      {[20, 100, 180].map((x) => (
        <line key={x} x1={x} x2={x} y1="0" y2="18" stroke={BLANCO} strokeOpacity="0.18" strokeWidth="2" />
      ))}
      <rect x="0" y="18" width="200" height="4" rx="2" fill={BLANCO} fillOpacity="0.35" />
      {/* La banda */}
      <line x1="0" x2="200" y1="122" y2="122" stroke={BLANCO} strokeOpacity="0.35" strokeWidth="3" />
      {[30, 170].map((x) => (
        <circle key={x} cx={x} cy="109" r="7" fill="#002238" stroke={BLANCO} strokeWidth="2" />
      ))}
      <g className="paso-late">
        <circle cx="100" cy="109" r="7" fill={ROJO} stroke={BLANCO} strokeWidth="2" />
      </g>
      <line x1="0" x2="200" y1="100" y2="100" stroke={BLANCO} strokeWidth="4" />
      {/* El robot, que va y viene */}
      <g className="paso-ronda">
        <g transform="translate(100 0)">
          <polygon points="-7,68 7,68 17,98 -17,98" fill={NARANJA} fillOpacity="0.25" />
          <rect x="-2.5" y="28" width="5" height="26" fill={BLANCO} fillOpacity="0.75" />
          <rect x="-18" y="10" width="36" height="18" rx="5" fill="#0d3f5c" stroke={BLANCO} strokeWidth="2" />
          <circle cx="-10" cy="17" r="3" fill={BLANCO} fillOpacity="0.9" />
          <circle cx="10" cy="17" r="3" fill={BLANCO} fillOpacity="0.9" />
          <circle cx="0" cy="23" r="2" fill={VERDE} />
          <rect x="-12" y="52" width="24" height="16" rx="4.5" fill={BLANCO} />
          <circle cx="-4.5" cy="60" r="4" fill="#002238" />
          <circle cx="6" cy="60" r="2.8" fill={NARANJA} />
        </g>
      </g>
    </>
  );
}

const DIBUJOS: Record<Clave, () => React.ReactNode> = {
  revision: Revision,
  aviso: Aviso,
  sitio: Sitio,
  seguimiento: Seguimiento,
  cierre: Cierre,
  banda: Banda,
  robot: Robot,
};

export default function IlustracionPaso({ clave, className = "" }: { clave: Clave; className?: string }) {
  const Dibujo = DIBUJOS[clave];
  return (
    <svg viewBox="0 0 200 130" className={`block h-full w-full ${className}`} aria-hidden="true">
      <Dibujo />
    </svg>
  );
}
