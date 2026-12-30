import type { AlarmaNoche } from "@/types/servicio";

const TRAZO = { fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const CAMPANA = "M6 17V11a6 6 0 0 1 12 0v6l1.6 2.2H4.4L6 17zM10.2 21.6a2 2 0 0 0 3.6 0";
const TELEFONO = "M6.4 3.2l3 .7 1.3 4.2-2 1.7a11.5 11.5 0 0 0 5.5 5.5l1.7-2 4.2 1.3.7 3a2.2 2.2 0 0 1-2.3 2.6C10.6 19.6 4.4 13.4 3.8 5.5a2.2 2.2 0 0 1 2.6-2.3z";
const LLAVE = "M14.8 6.4a4.6 4.6 0 0 1 5.9-1.5l-3 3 .5 2 2 .5 2.9-2.9a4.6 4.6 0 0 1-6.3 5.6L9.6 20.3a2.3 2.3 0 0 1-3.3-3.3l7.2-7.2a4.6 4.6 0 0 1 1.3-3.4z";
const SOL = "M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8zM12 2.4V4M12 20v1.6M2.4 12H4M20 12h1.6M5.2 5.2l1.1 1.1M17.7 17.7l1.1 1.1M5.2 18.8l1.1-1.1M17.7 6.3l1.1-1.1";

/** Los dibujos de la página: qué se hizo con cada alarma y las marcas del caso. */
export const FORMAS = {
  nadie: `${CAMPANA}M3.4 3.4L20.6 20.6`,
  visita: LLAVE,
  manana: SOL,
  llamada: TELEFONO,
  campana: CAMPANA,
  lupa: "M10.4 4a6.4 6.4 0 1 0 0 12.8 6.4 6.4 0 0 0 0-12.8zM15.2 15.2L20.6 20.6",
  palomita: "M4.6 12.8L9.6 17.8L19.6 6.6",
};
export type Forma = keyof typeof FORMAS;

export const Signo = ({ de, className = "h-5 w-5" }: { de: Forma; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
    <path d={FORMAS[de]} {...TRAZO} />
  </svg>
);

export const Sello = ({ tono, className }: { tono: AlarmaNoche["tono"]; className?: string }) => <Signo de={tono} className={className} />;
