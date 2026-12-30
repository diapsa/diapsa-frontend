import { Bridas, Cuerpo, F, L, Tubo, c, caja } from "./solidos";

/** Las piezas de la instalación, sin marcas ni letras. */

const puntos = (n: number, de: number, paso: number) => Array.from({ length: n }, (_, i) => de + i * paso);

/** Media rueda del volante: la de atrás o la de adelante del vástago. */
function Aro({ atras }: { atras?: boolean }) {
  const d = atras ? "M-43 -134A43 11 0 0 1 43 -134" : "M43 -134A43 11 0 0 1 -43 -134";
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={c("trazo")} style={{ strokeWidth: "calc(7px + 2px * var(--fg-l,1.5))" }} />
      <path d={d} stroke={c("volante")} strokeWidth="7" />
      <path d={d} stroke="#fff" strokeWidth="2" opacity=".5" transform="translate(0 -1.6)" />
    </g>
  );
}

/** Válvula de compuerta con su volante. El origen es el centro del tubo. */
export function Valvula() {
  return (
    <>
      <Cuerpo d="M-38 -15C-28 -17 -27 -30 -21 -35H21C27 -30 28 -17 38 -15V15C28 17 25 34 0 37C-25 34 -28 17 -38 15Z" />
      <path d="M-14 -34C-19 -14 -17 14 -9 33M14 -34C19 -14 17 14 9 33" fill="none" {...F} opacity=".45" />
      <Bridas x={-52} y={0} />
      <Bridas x={52} y={0} />
      {/* bonete, con su par de bridas acostadas */}
      <Cuerpo d="M-21 -34L-16 -56H16L21 -34Q0 -27 -21 -34Z" eje="v" />
      <Cuerpo d={caja(-34, -63, 68, 7, 1.6)} eje="v" />
      <Cuerpo d={caja(-34, -71, 68, 7, 1.6)} eje="v" />
      {[-27, -13.5, 0, 13.5, 27].map((x) => (
        <path key={x} d={`${caja(x - 3.4, -75.4, 6.8, 4.6, 0.8)}${caja(x - 3.4, -56, 6.8, 4.4, 0.8)}`} fill={c("metal")} {...F} />
      ))}
      {/* vástago, prensaestopas y yugo */}
      <Cuerpo d={caja(-3.2, -160, 6.4, 92, 1.4)} de="claro" eje="v" fino />
      <path d={puntos(10, -157, 3.4).map((y) => `M-3 ${y}l6 -1.6`).join("")} {...F} fill="none" />
      <Cuerpo d="M-14 -71L-10 -81H10L14 -71Z" eje="v" />
      <Cuerpo d={caja(-8, -88, 16, 7, 1)} de="metal" eje="v" />
      <Cuerpo d={caja(-16, -92, 32, 4.6, 1.4)} de="metal" eje="v" />
      {[-12.5, 12.5].map((x) => (
        <path key={x} d={`M${x} -96V-76`} stroke={c("trazo")} strokeWidth="2.6" strokeLinecap="round" />
      ))}
      {[-1, 1].map((s) => (
        <Cuerpo key={s} d={`M${s * 30} -71C${s * 31} -96 ${s * 17} -106 ${s * 12} -120L${s * 5} -120C${s * 10} -102 ${s * 23} -94 ${s * 22} -71Z`} eje="v" />
      ))}
      <Cuerpo d={caja(-14, -127, 28, 9, 2)} eje="v" />
      <Aro atras />
      <path d="M-40 -134H40M-24 -125.5L24 -142.5M-24 -142.5L24 -125.5" stroke={c("trazo")} strokeWidth="6.4" strokeLinecap="round" />
      <path d="M-40 -134H40M-24 -125.5L24 -142.5M-24 -142.5L24 -125.5" stroke={c("volante")} strokeWidth="3.6" strokeLinecap="round" />
      <Aro />
      <Cuerpo d={caja(-8, -141, 16, 13, 2.4)} de="volante" eje="v" />
      <Cuerpo d={caja(-3.2, -160, 6.4, 19, 1.4)} de="claro" eje="v" fino />
      <path d={puntos(5, -156, 3.4).map((y) => `M-3 ${y}l6 -1.6`).join("")} {...F} fill="none" />
    </>
  );
}

/** Manómetro de carátula con su llave. El origen es el lomo del tubo. */
export function Manometro() {
  return (
    <>
      <Cuerpo d={caja(-7, -8, 14, 9, 1)} eje="v" />
      <Cuerpo d={caja(-3, -26, 6, 19)} de="metal" eje="v" />
      <Cuerpo d={caja(-6, -21, 12, 8, 1.4)} de="metal" />
      <Cuerpo d={caja(5, -19, 9, 3.6, 1)} de="volante" fino />
      <circle cx="0" cy="-43" r="19" fill={c("oscuro")} {...L} />
      <circle cx="0" cy="-43" r="19" fill="url(#fg-luz-v)" />
      <circle cx="0" cy="-43" r="15" fill="#fff" {...F} />
      <path
        d={puntos(9, -215, 31.25)
          .map((g) => {
            const [a, b] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
            return `M${(a * 13).toFixed(1)} ${(b * 13 - 43).toFixed(1)}L${(a * 10).toFixed(1)} ${(b * 10 - 43).toFixed(1)}`;
          })
          .join("")}
        {...F}
      />
      <path d="M-3 -40.5L7.5 -51" stroke={c("trazo")} strokeWidth="2" strokeLinecap="round" />
      <circle cx="0" cy="-43" r="2.4" fill={c("trazo")} />
    </>
  );
}

/** Filtro separador de pie: entra abajo a la izquierda y sale arriba a la derecha. El origen es el piso, al centro. */
export function Filtro() {
  return (
    <>
      {/* pata de atrás */}
      <path d="M-5 -50H5V-4H-5Z" fill={c("oscuro")} {...L} />
      {/* purga */}
      <Tubo d="M0 -44V-20" w={10} />
      <Cuerpo d={caja(-9, -28, 18, 11, 2)} de="metal" />
      <Cuerpo d={caja(8, -25, 13, 4, 1.4)} de="volante" fino />
      {/* boquillas */}
      <Tubo d="M-86 -122H-38" />
      <Tubo d="M146 -222H38" />
      <Bridas x={-92} y={-122} />
      <Bridas x={152} y={-222} />
      <Cuerpo d="M-58 -137L-44 -145V-99L-58 -107Z" />
      <Cuerpo d="M58 -237L44 -245V-199L58 -207Z" />
      {/* cuerpo con sus casquetes */}
      <Cuerpo d="M-47 -262C-46 -276 -28 -285 0 -285S46 -276 47 -262V-62C46 -48 28 -39 0 -39S-46 -48 -47 -62Z" de="claro" eje="v" />
      <path d="M-47 -262Q0 -252 47 -262M-47 -62Q0 -52 47 -62" fill="none" {...F} opacity=".7" />
      <path d="M-47 -164Q0 -154 47 -164M-47 -161Q0 -151 47 -161" fill="none" {...F} opacity=".4" />
      {/* tapa atornillada */}
      <Cuerpo d={caja(-19, -292, 38, 12, 1)} de="claro" eje="v" />
      <Cuerpo d={caja(-30, -298, 60, 7, 1.5)} de="metal" eje="v" />
      <Cuerpo d={caja(-30, -306, 60, 7, 1.5)} de="metal" eje="v" />
      {[-24, -12, 0, 12, 24].map((x) => (
        <path key={x} d={`${caja(x - 3, -310, 6, 4.2, 0.8)}${caja(x - 3, -291, 6, 4, 0.8)}`} fill={c("metal")} {...F} />
      ))}
      <path d="M-13 -310V-316Q-13 -320 -9 -320H9Q13 -320 13 -316V-310" fill="none" stroke={c("trazo")} strokeWidth="3.4" strokeLinecap="round" />
      {/* placa y nivel */}
      <path d={caja(-30, -214, 30, 20, 1.5)} fill="#fff" {...F} />
      <path d="M-26 -208.5H-4M-26 -204H-8M-26 -199.5H-12" stroke={c("oscuro")} strokeWidth="1.5" opacity=".7" />
      <path d="M22 -146H31M22 -88H31" stroke={c("trazo")} strokeWidth="5" />
      <path d={caja(27, -152, 9, 70, 3)} fill={c("oscuro")} {...L} />
      <path d={caja(29.6, -144, 3.8, 54, 1.5)} fill="#fff" />
      <path d={caja(29.6, -104, 3.8, 14, 1)} fill={c("volante")} />
      {/* patas de adelante */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 45} -86H${s * 33}V-6H${s * 45}Z`} fill={c("metal")} {...L} />
          <path d={`M${s * 36} -84V-7`} {...F} opacity=".6" />
          <path d={`M${s * 45} -86L${s * 33} -76`} {...F} />
          <path d={caja(s * 39 - 13, -6, 26, 6, 1)} fill={c("oscuro")} {...L} />
        </g>
      ))}
    </>
  );
}

/** Soporte de tubo: zapata, poste y abrazadera. El origen es el centro del tubo; `h` es lo que falta al piso. */
export function Soporte({ x, y, h, w = 30 }: { x: number; y: number; h: number; w?: number }) {
  const r = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={caja(-21, h - 9, 42, 9, 1)} fill={c("losa")} {...L} />
      <path d={caja(-12, h - 13, 24, 4)} fill={c("oscuro")} {...F} />
      <Cuerpo d={caja(-5, r + 7, 10, h - r - 20)} de="metal" eje="v" />
      <path d={`M-16 ${r + 1}H16V${r + 7}H-16Z`} fill={c("oscuro")} {...L} />
      <path d={`M-3.5 ${r + 3}V${-r - 2.5}H3.5V${r + 3}Z`} fill={c("oscuro")} {...F} />
    </g>
  );
}

/**
 * Compresor de una sola carcasa con su motor, sobre patín. El origen es el
 * centro de la carcasa, a la altura de la flecha; el piso queda a 110.
 */
export function Compresor() {
  return (
    <>
      {/* patín y zapata */}
      <path d={caja(-64, 98, 336, 12, 1)} fill={c("losa")} {...L} />
      <path d={caja(-52, 76, 312, 6)} fill={c("metal")} {...L} />
      <path d={caja(-48, 82, 304, 11)} fill={c("oscuro")} {...L} />
      <path d={caja(-52, 92, 312, 6)} fill={c("metal")} {...L} />
      {[-30, 60, 150, 236].map((x) => (
        <path key={x} d={`M${x} 82v11`} {...L} />
      ))}
      {/* descarga: sale de lado y baja al piso */}
      <Tubo d="M-30 22H-44Q-66 22 -66 44V110" w={24} />
      <Bridas x={-66} y={66} R={23} w={24} giro={90} />
      {/* patas de la carcasa */}
      <path d="M-26 40H-8V76H-32ZM6 40H24L30 76H6Z" fill={c("oscuro")} {...L} />
      {/* carcasa */}
      <Cuerpo d="M-30 -20Q-44 -18 -44 0T-30 20Z" de="metal" />
      <Cuerpo d={caja(-34, -48, 10, 96, 2)} de="metal" />
      <Cuerpo d="M-24 -46Q-22 -54 -12 -54H14Q22 -54 24 -46V46Q22 54 14 54H-12Q-22 54 -24 46Z" de="claro" />
      <path d="M-10 -53Q-15 0 -10 53M12 -53Q17 0 12 53" fill="none" {...F} opacity=".4" />
      <Cuerpo d={caja(24, -57, 11, 114, 2)} de="metal" />
      {[-48, -29, -10, 10, 29, 48].map((y) => (
        <path key={y} d={`${caja(-38.5, y * 0.84 - 3.2, 4.5, 6.4, 0.8)}${caja(19.5, y - 3.4, 4.5, 6.8, 0.8)}`} fill={c("claro")} {...F} />
      ))}
      {/* boquilla de succión */}
      <Cuerpo d="M-21 -53L-15 -64H15L21 -53Z" eje="v" />
      <Bridas x={0} y={-76} giro={90} />
      {/* sello y flecha */}
      <Cuerpo d={caja(48, -6.5, 28, 13)} de="claro" />
      <Cuerpo d={caja(35, -22, 7, 44, 1.5)} de="metal" />
      <Cuerpo d={caja(42, -13, 6, 26, 1.5)} de="oscuro" />
      {[-17, 17].map((y) => (
        <path key={y} d={caja(42, y - 2.8, 4, 5.6, 0.8)} fill={c("claro")} {...F} />
      ))}
      {/* guarda del cople */}
      <path d="M68 76V-10Q68 -26 84 -26H92Q108 -26 108 -10V76Z" fill={c("volante")} />
      <path d="M68 76V-10Q68 -26 84 -26H92Q108 -26 108 -10V76Z" fill="url(#fg-luz-h)" {...L} />
      <path d={[-12, -3, 6, 15, 24].flatMap((y) => [75, 82, 89, 96].map((x) => `M${x} ${y}h4`)).join("")} stroke={c("trazo")} strokeWidth="3.4" strokeLinecap="round" opacity=".6" />
      <Motor />
    </>
  );
}

/** Motor cerrado con aletas, su caja de conexiones y la tapa del ventilador. */
function Motor() {
  return (
    <>
      <path d="M122 40H144V76H116ZM202 40H224L230 76H202Z" fill={c("oscuro")} {...L} />
      <Cuerpo d="M110 -30Q110 -40 120 -40V40Q110 40 110 30Z" de="motor" />
      <Cuerpo d={caja(118, -45, 106, 90, 3)} de="motor" />
      <path d={[-38, -31, -24, -16, -8, 0, 8, 16, 24, 31, 38].map((y) => `M121 ${y}H221`).join("")} {...L} opacity=".55" />
      <path d={[-36.2, -29.2, -22.2, -14.2, -6.2].map((y) => `M122 ${y}H220`).join("")} stroke="#fff" strokeWidth="1.3" opacity=".6" />
      <Cuerpo d="M224 -46H242Q256 -44 256 -30V30Q256 44 242 46H224Z" de="motor" />
      <path d={[-28, -17, -6, 5, 16, 27].map((y) => `M236 ${y}H251`).join("")} {...L} />
      <Cuerpo d={caja(150, -68, 40, 25, 2)} de="motor" />
      <path d={caja(146, -73, 48, 6, 1.5)} fill={c("motor")} {...L} />
      <path d="M130 -45V-52a5 5 0 0 1 10 0V-45" fill="none" stroke={c("trazo")} strokeWidth="3" />
      <path d={caja(154, 6, 32, 16, 1)} fill="#fff" {...F} />
      <path d="M158 11H180M158 16H174" stroke={c("oscuro")} strokeWidth="1.5" opacity=".7" />
    </>
  );
}
