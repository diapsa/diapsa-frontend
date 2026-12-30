import type { ReactNode } from "react";
import type { MudaArco } from "@/types/servicio";
import css from "./arco.module.css";
import { AZUL, Candado } from "./piezas";

/**
 * La persona que abre el tablero, de frente. Un solo cuerpo y tres mudas de
 * ropa; en "no se abre" lleva la de algodón y un candado en la mano. El origen
 * está al centro, arriba del casco, y las suelas quedan en y = 452.
 * Es un dibujo: no es una guía para vestirse.
 */

const PIEL = "#d8a07a";
const LINEA = { stroke: AZUL, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const PLIEGUE = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Tela con luz de la izquierda: claro, base, sombra y el trazo de los pliegues. */
type Tela = [claro: string, base: string, sombra: string, pliegue: string];
const CAMISA: Tela = ["#cfe3ef", "#a9c9de", "#83aac4", "#5d87a3"];
const MEZCLILLA: Tela = ["#5a86a6", "#3f6785", "#2b4b64", "#1c3850"];
const GRUESA: Tela = ["#b3c2cc", "#8fa3b0", "#6b808e", "#4c616f"];
const TRAJE: Tela = ["#4a80a4", "#2f5f80", "#1e4560", "#123248"];

const Luz = ({ id, t: [claro, base, sombra] }: { id: string; t: Tela }) => (
  <linearGradient id={id} x1="0" x2="1">
    <stop offset="0" stopColor={claro} />
    <stop offset=".42" stopColor={base} />
    <stop offset="1" stopColor={sombra} />
  </linearGradient>
);

const Espejo = ({ children }: { children: ReactNode }) => <g transform="scale(-1 1)">{children}</g>;

/** Guante aislante naranja, con el protector de cuero encima. Cuelga de la muñeca derecha del dibujo. */
function Guante({ x, y, giro = -7, k = 1 }: { x: number; y: number; giro?: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${k})`}>
      <path d="M-15.5 -40Q0 -35.5 15.5 -40L12.5 2H-12.5Z" fill="#f58a10" {...LINEA} />
      <path d="M-16.2 -40.5Q0 -35.5 16.2 -40.5L15.7 -34.8Q0 -29.6 -15.7 -34.8Z" fill="#ffb254" {...LINEA} strokeWidth="1.8" />
      <path d="M-8.4 -27L-7 -13" stroke="#ffc680" strokeWidth="3" strokeLinecap="round" />
      {/* el dorso y los cuatro dedos, a medio cerrar */}
      <path d="M-11 8C-13 17 -13.6 25 -12.6 32C-12.4 38 -11 45 -7.4 46.6C-5 47.6 -3.4 46.4 -2.8 44.6C-1.8 49 0 51 2.4 51C4.8 51 6 49.4 6.2 47C7.4 49.2 9 49.8 10.8 49C12.8 48 13.2 45.6 13.2 43.4C15.8 43.4 16.8 40 16.9 36C17.2 26 15.4 16 11.6 8Z" fill="#dcb880" {...LINEA} />
      <path d="M-2.8 44.6C-3.6 40 -3.7 36 -3.2 31.6M6.2 47C6 42 5.6 37 5.4 32M13.2 43.4C13 39 12 35 11 31.6" stroke="#7d5a2e" strokeWidth="1.8" {...PLIEGUE} />
      <path d="M-9 26.6C-4 24 5 24 13.6 26.8" stroke="#a87d46" strokeWidth="1.6" {...PLIEGUE} />
      <path d="M-8.6 13C-9.6 18 -10 22 -9.8 25" stroke="#f3d9ac" strokeWidth="2.6" {...PLIEGUE} />
      {/* el pulgar, hacia el cuerpo */}
      <path d="M-10 6C-16 12 -19.4 21 -18.6 30C-18.2 35.6 -13.6 37 -11.6 33C-10 29 -8.4 24 -7.6 18Z" fill="#cfa86e" {...LINEA} strokeWidth="2" />
      {/* puño de cuero */}
      <path d="M-14.4 -13Q0 -8.4 14.4 -13L12.6 8.6Q0 13 -12.4 8.6Z" fill="#dcb880" {...LINEA} />
      <path d="M-13.6 -3.4Q0 1.4 13.6 -3.4" stroke="#7d5a2e" strokeWidth="3" fill="none" />
    </g>
  );
}

/** El brazo derecho del dibujo. `k` es lo que engorda la tela y `h` lo que baja o sube el hombro. */
function Brazo({ tela, luz, k = 0 }: { tela: Tela; luz: string; k?: number }) {
  return (
    <>
      <path
        d={`M40 97C${54 + k * 0.7} 100 ${64 + k} 109 ${67 + k} 130C${69 + k} 152 ${73 + k} 170 ${76 + k} 188C${78 + k * 0.9} 200 ${81 + k * 0.7} 212 ${82 + k * 0.45} 224L${64 + k * 0.45} 228C${58 + k * 0.2} 216 54 206 51 194C48 180 45 165 42 146Z`}
        fill={`url(#${luz})`}
        {...LINEA}
      />
      {/* codo y muñeca */}
      <path d={`M${73 + k} 182C${68 + k} 189 62 189 54 185M58 174C62 180 67 181 ${71 + k} 178`} stroke={tela[3]} strokeWidth="1.7" {...PLIEGUE} />
      <path d={`M57 122C60 134 61 146 61 158M58 206C62 208 66 208 70 206`} stroke={tela[3]} strokeWidth="1.5" {...PLIEGUE} opacity=".7" />
    </>
  );
}

function Botas() {
  const bota = (
    <>
      <path d="M12 414C11 426 10 434 9 440C8 447 10 450 15 450H47C52 450 53 446 52 440C50 431 47 424 46 414Z" fill="#8c5a33" {...LINEA} />
      <path d="M9 441C9 448 11 452 16 452H47C52 452 54 447 52.6 441C44 445.5 17 445.5 9 441Z" fill="#2a1c12" {...LINEA} strokeWidth="1.8" />
      <path d="M17 436C18 428 24 424 30 424C37 424 43 428 45 436" stroke="#5c3719" strokeWidth="1.8" {...PLIEGUE} />
      <path d="M24 420H37M23.4 425H38.4" stroke="#f0d9b8" strokeWidth="2" {...PLIEGUE} />
    </>
  );
  return (
    <>
      {bota}
      <Espejo>{bota}</Espejo>
    </>
  );
}

/** El pantalón. `k` lo hace más holgado. */
function Pantalon({ tela, luz, k = 0, mezclilla = false }: { tela: Tela; luz: string; k?: number; mezclilla?: boolean }) {
  const pierna = (
    <>
      {/* muslo, rodilla, pantorrilla y ruedo */}
      <path d={`M12 318C20 327 32 328 ${44 + k} 321M15 332C23 338 31 338 ${39 + k} 335M14 408C22 413 33 413 ${42 + k} 407M12 399C19 403 26 403 33 401M${50 + k} 238C44 246 36 250 28 251`} stroke={tela[3]} strokeWidth="1.8" {...PLIEGUE} />
      <path d="M3 262C7 255 13 250 20 247" stroke={tela[3]} strokeWidth="1.8" {...PLIEGUE} />
    </>
  );
  return (
    <>
      <path
        d={`M${-45 - k} 204H${45 + k}C${50 + k} 226 ${53 + k} 250 ${52 + k} 280C${51 + k} 300 ${47 + k} 314 ${46 + k} 328C${46 + k} 346 ${49 + k} 362 ${48 + k} 382C${47.4 + k} 398 ${46.4 + k} 410 ${46 + k} 423Q${28 + k / 2} 430 ${10 - k * 0.3} 424C${9 - k * 0.3} 400 ${9 - k * 0.3} 372 ${10 - k * 0.3} 330C9.4 306 6 280 2.6 261Q0 257 -2.6 261C-6 280 -9.4 306 ${-10 + k * 0.3} 330C${-9 + k * 0.3} 372 ${-9 + k * 0.3} 400 ${-10 + k * 0.3} 424Q${-28 - k / 2} 430 ${-46 - k} 423C${-46.4 - k} 410 ${-47.4 - k} 398 ${-48 - k} 382C${-49 - k} 362 ${-46 - k} 346 ${-46 - k} 328C${-47 - k} 314 ${-51 - k} 300 ${-52 - k} 280C${-53 - k} 250 ${-50 - k} 226 ${-45 - k} 204Z`}
        fill={`url(#${luz})`}
        {...LINEA}
      />
      {/* la pierna de atrás de la luz */}
      <path d="M2.6 261C6 280 9.4 306 10 330C9 372 9 400 10 424Q14 426 19 426.6C17 380 20 330 14 290Q10 268 2.6 261Z" fill={tela[3]} opacity=".28" />
      {pierna}
      <Espejo>{pierna}</Espejo>
      <path d={`M${-38 - k} 262C${-40 - k} 284 ${-37 - k} 300 ${-34 - k} 312M${-35 - k} 346C${-38 - k} 362 ${-37 - k} 380 ${-35 - k} 394`} stroke={tela[0]} strokeWidth="4" {...PLIEGUE} opacity=".6" />
      {mezclilla && (
        <>
          <path d="M0 214V247C0 251 -5 254 -10 252M-46 224C-38 229 -28 229 -23 216M46 224C38 229 28 229 23 216" stroke={tela[3]} strokeWidth="1.7" {...PLIEGUE} />
          {/* pretina de tela, sin hebilla: nada de metal frente a un tablero */}
          <path d="M-46 202H46L47.4 214Q0 219 -47.4 214Z" fill={tela[1]} {...LINEA} strokeWidth="1.8" />
        </>
      )}
    </>
  );
}

/** Cara, lentes y tapones con su cordón. `solo` deja ver el óvalo que descubre el pasamontañas. */
function Cara({ cordon = true }: { cordon?: boolean }) {
  return (
    <>
      <path d="M-13 66V92Q0 104 13 92V66Z" fill="#b97f5a" {...LINEA} strokeWidth="2" />
      <path d="M-23 46C-28 45 -29 58 -23 61M23 46C28 45 29 58 23 61" fill={PIEL} {...LINEA} strokeWidth="2" />
      <path d="M-23 34V54C-23 68 -12 82 0 82C12 82 23 68 23 54V34Z" fill={PIEL} {...LINEA} />
      <path d="M8 34H23V54C23 68 12 82 0 82C12 74 16 58 8 34Z" fill="#b97f5a" opacity=".45" />
      {/* patillas, boca y nariz */}
      <path d="M-23 36H-18.6C-18.8 44 -19.4 52 -22.6 59ZM23 36H18.6C18.8 44 19.4 52 22.6 59Z" fill="#33211a" />
      <path d="M-6.4 70.2C-2.8 72.8 2.8 72.8 6.4 70.2" stroke="#7d4429" strokeWidth="2.1" {...PLIEGUE} />
      <path d="M-3.4 64.4C-1.4 66 1.4 66 3.4 64.4" stroke="#8f5334" strokeWidth="1.7" {...PLIEGUE} />
      {/* ojos y cejas, detrás de los lentes */}
      <path d="M-15.6 46.6C-12 44.4 -8 44.4 -5.4 45.8M15.6 46.6C12 44.4 8 44.4 5.4 45.8" stroke="#33211a" strokeWidth="2.6" {...PLIEGUE} />
      <path d="M-13.6 53.4C-11.6 51.4 -8.6 51.4 -6.8 53.4M13.6 53.4C11.6 51.4 8.6 51.4 6.8 53.4" stroke="#3a2418" strokeWidth="2.2" {...PLIEGUE} />
      <circle cx="-10.2" cy="53.6" r="2" fill="#2a1a10" />
      <circle cx="10.2" cy="53.6" r="2" fill="#2a1a10" />
      <path d="M-23 47.4C-14 45 -5 45.4 0 47.4C5 45.4 14 45 23 47.4C23 56 19 60.6 12 60.6C6 60.6 3.4 57.4 0 54.6C-3.4 57.4 -6 60.6 -12 60.6C-19 60.6 -23 56 -23 47.4Z" fill="#e6f7ff" fillOpacity=".34" stroke={AZUL} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-18 50.4L-13.6 57M6 50L10.6 57" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".9" />
      {cordon && (
        <>
          <path d="M-25 56C-31 74 -27 92 -17 102C-7 111 7 111 17 102C27 92 31 74 25 56" stroke={AZUL} strokeWidth="3.6" {...PLIEGUE} />
          <path d="M-25 56C-31 74 -27 92 -17 102C-7 111 7 111 17 102C27 92 31 74 25 56" stroke="#ffc35a" strokeWidth="1.8" {...PLIEGUE} />
          <circle cx="-25.4" cy="54.6" r="3.6" fill="#ffb02e" stroke={AZUL} strokeWidth="1.6" />
          <circle cx="25.4" cy="54.6" r="3.6" fill="#ffb02e" stroke={AZUL} strokeWidth="1.6" />
        </>
      )}
    </>
  );
}

function Casco({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={`${id}-casco`} x1="0" x2="1">
        <stop offset="0" stopColor="#ffc766" />
        <stop offset=".4" stopColor="#fc9f01" />
        <stop offset="1" stopColor="#c96f00" />
      </linearGradient>
      <path d="M-30 36C-33 14 -19 0 0 0C19 0 33 14 30 36Q0 26 -30 36Z" fill={`url(#${id}-casco)`} {...LINEA} />
      <path d="M-8 1.6C-10 11 -10 20 -9.4 29.6M8 1.6C10 11 10 20 9.4 29.6" stroke="#a85c00" strokeWidth="1.8" {...PLIEGUE} />
      <path d="M-23 25C-23 16 -19 10 -15 7.4" stroke="#ffe6ba" strokeWidth="3.4" {...PLIEGUE} />
      <path d="M-36 38C-22 26 22 26 36 38C33 43 28 43 25 41.6C12 35.4 -12 35.4 -25 41.6C-28 43 -33 43 -36 38Z" fill={`url(#${id}-casco)`} {...LINEA} />
    </>
  );
}

function CamisaAlgodon({ id }: { id: string }) {
  return (
    <>
      <path d="M-20 87C-32 92 -45 94 -51 102C-56 118 -53 146 -50 168C-48 182 -47 194 -46.6 206Q0 213 46.6 206C47 194 48 182 50 168C53 146 56 118 51 102C45 94 32 92 20 87Q0 100 -20 87Z" fill={`url(#${id}-camisa)`} {...LINEA} />
      {/* cuello, tapeta, bolsas y pliegues */}
      <path d="M0 104V209" stroke={CAMISA[3]} strokeWidth="1.8" />
      <path d="M-6 107V209" stroke={CAMISA[3]} strokeWidth="1.1" opacity=".6" />
      {[122, 144, 166, 188].map((y) => (
        <circle key={y} cx="-3" cy={y} r="1.9" fill="#fff" stroke={CAMISA[3]} strokeWidth="1" />
      ))}
      {[1, -1].map((l) => (
        <g key={l} transform={`scale(${l} 1)`}>
          <path d="M12 128H36V152L24 156L12 152Z" fill="none" stroke={CAMISA[3]} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 128H36V135L24 139L12 135Z" fill={CAMISA[1]} stroke={CAMISA[3]} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M47 176C40 183 32 187 24 187M46 193C40 198 34 200 27 199M46 122C42 116 39 110 38 104" stroke={CAMISA[3]} strokeWidth="1.5" {...PLIEGUE} opacity=".75" />
          <path d="M20 86L0 105L9 116L30 95Z" fill={l < 0 ? CAMISA[0] : CAMISA[1]} {...LINEA} strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

/** Lo que aguanta la prenda, escrito en el pecho. En celular solo cabe el número. */
const Aguanta = ({ y, dice }: { y: number; dice: string }) => (
  <g aria-hidden="true" textAnchor="middle" fontWeight="800" fill={AZUL}>
    <rect x="-44" y={y} width="88" height="56" rx="4" fill="#fff" stroke={AZUL} strokeWidth="2" />
    <text y={y + 27} fontSize="28" letterSpacing="-1" className="max-lg:hidden">{dice}</text>
    <text y={y + 48} fontSize="21.5" letterSpacing="-.8" className="max-lg:hidden">cal/cm²</text>
    <text y={y + 38} fontSize="36" letterSpacing="-1.4" className="lg:hidden">{dice}</text>
  </g>
);

function ChamarraGruesa({ id }: { id: string }) {
  return (
    <>
      <path d="M-24 90C-36 94 -48 96 -54 104C-60 122 -57 154 -56 180L-57 240Q0 250 57 240L56 180C57 154 60 122 54 104C48 96 36 94 24 90Q0 104 -24 90Z" fill={`url(#${id}-gruesa)`} {...LINEA} />
      <path d="M-6 108V245M6 108V245" stroke={GRUESA[3]} strokeWidth="1.6" />
      <path d="M-57 230Q0 240 57 230" stroke={GRUESA[3]} strokeWidth="1.5" strokeDasharray="5 4" fill="none" />
      {[1, -1].map((l) => (
        <g key={l} transform={`scale(${l} 1)`}>
          <path d="M54 188C46 195 38 197 30 196M55 206C48 212 40 214 33 213M50 128C46 121 43 114 42 107" stroke={GRUESA[3]} strokeWidth="1.7" {...PLIEGUE} />
          <path d="M16 204H46V210L31 215L16 210Z" fill={GRUESA[1]} stroke={GRUESA[3]} strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      ))}
      <Aguanta y={128} dice="8" />
    </>
  );
}

function Pasamontanas() {
  return (
    <>
      <path d="M-27 30C-31 52 -30 70 -31 82C-33 92 -38 98 -45 103C-24 119 24 119 45 103C38 98 33 92 31 82C30 70 31 52 27 30Z" fill="#6b808e" {...LINEA} />
      <path d="M-30 86C-18 97 18 97 30 86M-35 97C-20 108 20 108 35 97" stroke="#445867" strokeWidth="1.7" {...PLIEGUE} />
      <path d="M-24 46C-26 60 -25 70 -25 80" stroke="#a9b9c4" strokeWidth="3" {...PLIEGUE} opacity=".7" />
      <clipPath id="ar-ovalo">
        <path d="M-19.5 38H19.5V56C19.5 68 11 76.5 0 76.5C-11 76.5 -19.5 68 -19.5 56Z" />
      </clipPath>
      <g clipPath="url(#ar-ovalo)">
        <Cara cordon={false} />
      </g>
      <path d="M-19.5 36V56C-19.5 68 -11 76.5 0 76.5C11 76.5 19.5 68 19.5 56V36" fill="none" stroke={AZUL} strokeWidth="2.2" />
    </>
  );
}

/** La careta: visor curvo ámbar, colgado del casco, hasta debajo de la barbilla. */
function Careta({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={`${id}-ambar`} x1="0" x2="1">
        <stop offset="0" stopColor="#ffd98a" stopOpacity=".78" />
        <stop offset=".45" stopColor="#f3a42a" stopOpacity=".5" />
        <stop offset="1" stopColor="#c56f08" stopOpacity=".72" />
      </linearGradient>
      <path d="M-35 32C-39 56 -38 80 -30 96Q0 110 30 96C38 80 39 56 35 32Q0 20 -35 32Z" fill={`url(#${id}-ambar)`} {...LINEA} />
      <path d="M-33 88C-32 91 -31 94 -30 96Q0 110 30 96C31 94 32 91 33 88Q0 101 -33 88Z" fill="#41566a" {...LINEA} strokeWidth="1.8" />
      <path d="M-36 27Q0 14 36 27V37Q0 24 -36 37Z" fill="#41566a" {...LINEA} />
      <path d="M-28 44C-30 58 -29 70 -26 80" stroke="#fff" strokeWidth="5" {...PLIEGUE} opacity=".75" />
      <path d="M-18 40C-19.6 48 -19.6 56 -18.8 62" stroke="#fff" strokeWidth="2.6" {...PLIEGUE} opacity=".55" />
      <circle cx="-34" cy="32" r="4.4" fill="#c3d2dc" {...LINEA} strokeWidth="1.8" />
      <circle cx="34" cy="32" r="4.4" fill="#c3d2dc" {...LINEA} strokeWidth="1.8" />
    </>
  );
}

/** Chamarra larga del traje, hasta medio muslo. */
function ChamarraTraje({ id }: { id: string }) {
  return (
    <>
      <path d="M-34 98C-46 100 -58 104 -64 114C-70 134 -67 170 -67 200C-68 232 -70 262 -72 288Q0 302 72 288C70 262 68 232 67 200C67 170 70 134 64 114C58 104 46 100 34 98Z" fill={`url(#${id}-traje)`} {...LINEA} />
      <path d="M-9 128V297M9 128V297" stroke={TRAJE[3]} strokeWidth="1.8" />
      <path d="M-71 277Q0 291 71 277" fill="none" stroke={TRAJE[3]} strokeWidth="1.6" strokeDasharray="5 4" />
      {[226, 254].map((y) => (
        <rect key={y} x="-14" y={y} width="28" height="9" rx="2" fill={TRAJE[2]} stroke={TRAJE[3]} strokeWidth="1.4" />
      ))}
      <path d="M-56 140C-60 172 -58 206 -61 250" stroke={TRAJE[0]} strokeWidth="5" {...PLIEGUE} opacity=".5" />
      {[1, -1].map((l) => (
        <path key={l} transform={`scale(${l} 1)`} d="M64 212C54 220 44 222 34 220M66 236C56 244 46 246 36 244M66 262C58 268 50 270 42 269" stroke={TRAJE[3]} strokeWidth="2" {...PLIEGUE} />
      ))}
      <Aguanta y={156} dice="25" />
    </>
  );
}

/** La capucha cubre cabeza, cuello y hombros. El visor es lo único que se mira. */
function Capucha({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={`${id}-visor`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#5d7f74" />
        <stop offset=".5" stopColor="#1d3d3a" />
        <stop offset="1" stopColor="#0b2022" />
      </linearGradient>
      <path d="M0 -8C-26 -8 -42 8 -43 32C-44 56 -45 76 -50 92C-54 104 -60 112 -66 120C-50 138 -26 146 0 146C26 146 50 138 66 120C60 112 54 104 50 92C45 76 44 56 43 32C42 8 26 -8 0 -8Z" fill={`url(#${id}-traje)`} {...LINEA} />
      <path d="M-28 1C-34 10 -36 20 -36 30M-20 -3C-10 5 10 5 20 -3" stroke={TRAJE[3]} strokeWidth="1.8" {...PLIEGUE} />
      <path d="M-46 96C-36 110 -26 118 -14 122M46 96C36 110 26 118 14 122M-54 112C-46 122 -38 128 -28 132M54 112C46 122 38 128 28 132M-38 88C-34 98 -28 105 -20 109M38 88C34 98 28 105 20 109" stroke={TRAJE[3]} strokeWidth="2" {...PLIEGUE} />
      <path d="M-38 26C-38.6 48 -39.6 68 -44 86" stroke={TRAJE[0]} strokeWidth="4" {...PLIEGUE} opacity=".7" />
      <path d="M-34 24Q0 13 34 24Q38 25 38 30V72Q38 78 34 79.6Q0 90 -34 79.6Q-38 78 -38 72V30Q-38 25 -34 24Z" fill="#16384d" {...LINEA} />
      <path d="M-29 31Q0 21.6 29 31Q31 32 31 35V68Q31 71.6 29 72.6Q0 81 -29 72.6Q-31 71.6 -31 68V35Q-31 32 -29 31Z" fill={`url(#${id}-visor)`} stroke={AZUL} strokeWidth="1.8" />
      <path d="M-24 38L-12 34.6L-20 68L-25.6 66.4Z" fill="#fff" opacity=".42" />
      <path d="M-7 33.6L-2 32.8L-11 71L-15 70Z" fill="#fff" opacity=".24" />
    </>
  );
}

interface Props {
  viste: MudaArco;
  id: string;
  /** Con la protección más rápida: la muda pesada se va y queda esta. */
  deja?: MudaArco;
}

export default function Persona({ viste, id, deja }: Props) {
  const ligera = viste === "algodon" || viste === "noSeAbre";
  const [tela, luz, k] = ligera ? ([CAMISA, `${id}-camisa`, 0] as const) : viste === "careta" ? ([GRUESA, `${id}-gruesa`, 6] as const) : ([TRAJE, `${id}-traje`, 14] as const);
  const brazos = (
    <>
      <Brazo tela={tela} luz={luz} k={k} />
      <Espejo>
        <Brazo tela={tela} luz={luz} k={k} />
      </Espejo>
      <Guante x={76 + k * 0.45} y={246} k={k > 9 ? 1.06 : 1} />
      <Espejo>
        <Guante x={76 + k * 0.45} y={246} k={k > 9 ? 1.06 : 1} />
      </Espejo>
    </>
  );
  /* al quitarse lo pesado, lo ligero ya está abajo y no se mueve */
  const [baja1, baja2, baja3] = deja ? [] : [css.viste1, css.viste2, css.viste3];
  return (
    <g>
      <defs>
        <Luz id={`${id}-camisa`} t={CAMISA} />
        <Luz id={`${id}-mezclilla`} t={MEZCLILLA} />
        {(viste === "careta" || deja === "careta") && <Luz id={`${id}-gruesa`} t={GRUESA} />}
        {viste === "capucha" && <Luz id={`${id}-traje`} t={TRAJE} />}
      </defs>
      <ellipse cx="4" cy="452" rx="92" ry="10" fill={AZUL} opacity=".2" />
      <Botas />
      <g className={baja1}>
        {ligera ? <Pantalon tela={MEZCLILLA} luz={`${id}-mezclilla`} mezclilla /> : <Pantalon tela={tela} luz={luz} k={viste === "capucha" ? 8 : 4} />}
      </g>
      {viste === "capucha" ? (
        <>
          {/* la cara y el casco, mientras baja la capucha */}
          <Cara cordon={false} />
          <Casco id={id} />
          <g className={baja2}>
            {brazos}
            <ChamarraTraje id={id} />
          </g>
        </>
      ) : (
        <>
          <Cara />
          <g className={baja2}>
            {brazos}
            {viste === "careta" ? <ChamarraGruesa id={id} /> : <CamisaAlgodon id={id} />}
          </g>
          {ligera && <path d="M-25 56C-31 74 -27 92 -17 102C-7 111 7 111 17 102C27 92 31 74 25 56" stroke="#ffc35a" strokeWidth="2.6" {...PLIEGUE} />}
        </>
      )}
      <g className={baja3}>
        {viste === "capucha" && <Capucha id={id} />}
        {viste === "careta" && <Pasamontanas />}
        {viste !== "capucha" && <Casco id={id} />}
        {viste === "careta" && <Careta id={id} />}
      </g>
      {deja === "careta" && (
        <g className={css.seQuita} aria-hidden="true">
          <Careta id={`${id}-d`} />
        </g>
      )}
      {viste === "noSeAbre" && <Candado en={[-83, 288]} k={0.95} className={css.cuelga} />}
    </g>
  );
}
