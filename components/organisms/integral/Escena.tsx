import Image from "next/image";
import type { ClaveIntegral, MaquinaIntegral, TecnicaIntegral } from "@/types/servicio";
import { CUADRO, ID_CUERPO } from "./encuadre";
import type { Dibujo } from "./Maquinas";
import css from "./integral.module.css";

/** La máquina suelta, para su pestaña y para cada papel. */
export function Cuerpo({ m, sizes, className = "" }: { m: MaquinaIntegral; sizes: string; className?: string }) {
  if (m.foto) {
    /* el recorte deja el motor completo y sus dos rodamientos */
    return (
      <span className={`relative block aspect-[800/428] overflow-hidden ${className}`}>
        <Image src={m.foto} alt="" width={1400} height={1050} sizes={sizes} draggable={false} className="absolute left-[-42.5%] top-[-35.05%] h-auto w-[175%] max-w-none" />
      </span>
    );
  }
  return (
    <svg viewBox={CUADRO[m.id]} className={`block h-auto ${className}`} aria-hidden="true">
      <use href={`#${ID_CUERPO[m.id as Exclude<ClaveIntegral, "motor">]}`} />
    </svg>
  );
}

/** En un papel la máquina va en gris y solo la marca de su técnica trae color. */
export function EnPapel({ m, dibujo, tecnica }: { m: MaquinaIntegral; dibujo: Dibujo; tecnica: TecnicaIntegral }) {
  return (
    <span className="relative block">
      <Cuerpo m={m} sizes="(min-width: 64rem) 560px, 290px" className={`w-full ${css.gris}`} />
      <svg viewBox={CUADRO[m.id]} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {dibujo.marca[tecnica]}
      </svg>
    </span>
  );
}

/** Ya juntos: la máquina a color, las marcas que caen una por una y, al final, la pieza. */
export function Junta({ m, dibujo }: { m: MaquinaIntegral; dibujo: Dibujo }) {
  return (
    <div className="relative" role="img" aria-label={m.alt.replace("{ve}", m.ve.juntos)}>
      {m.foto && <Cuerpo m={m} sizes="(min-width: 64rem) 980px, 680px" className="w-full" />}
      <svg viewBox={CUADRO[m.id]} className={`${m.foto ? "absolute inset-0 h-full" : "block h-auto"} w-full overflow-visible`} aria-hidden="true">
        {dibujo.junto}
        {m.reportes.map((r, i) => (
          <g key={r.tecnica} className={css.marca} style={{ animationDelay: `${0.25 + i * 0.14}s` }}>
            {dibujo.marca[r.tecnica]}
          </g>
        ))}
      </svg>
    </div>
  );
}
