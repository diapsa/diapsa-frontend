import type { AlarmaNoche } from "@/types/servicio";
import css from "./remoto.module.css";

/** La forma de cada señal es lo único que se compara: pico, caída, meseta, subida y escalón. */
const SENALES: Record<AlarmaNoche["id"], { d: string; marcas: [number, number, "start" | "middle" | "end"][]; fin: [number, number] }> = {
  arranque: { d: "M10 97L22 96 34 97 46 96 58 97 66 95 72 34 77 46 82 40 90 60 100 75 114 82 130 80 146 83 162 80 178 83 194 81", marcas: [[97, 48, "start"]], fin: [194, 81] },
  despegado: { d: "M10 56L20 50 30 58 40 49 50 57 60 51 70 58 80 50 90 57 98 52 104 90 116 92 130 91 146 92 162 91 178 92 194 91", marcas: [[108, 78, "start"]], fin: [194, 91] },
  tablero: { d: "M10 88L26 86 40 78 54 64 68 55 82 51 98 50 114 51 130 50 146 51 162 50 178 51 194 50", marcas: [], fin: [194, 50] },
  ventilador: { d: "M10 91L24 89 38 91 52 87 66 88 80 82 94 81 108 74 122 69 136 60 150 53 164 42 178 36 192 25", marcas: [], fin: [192, 25] },
  par: { d: "M10 88L22 85 34 88 46 85 58 88 70 85 82 88 92 86 98 52 110 49 122 52 134 49 146 52 158 49 170 52 182 49 194 51", marcas: [[12, 74, "start"], [202, 38, "end"]], fin: [194, 51] },
};

/** El mismo cuadro chico en las cinco, siempre en el mismo lugar del dibujo. */
export default function Trazo({ alarma: a }: { alarma: AlarmaNoche }) {
  const s = SENALES[a.id];
  const alerta = a.tono === "llamada";
  return (
    <svg viewBox="0 0 206 106" className={`${css.trazo} absolute bottom-0 left-0 h-auto bg-[#002338]/90`} aria-hidden="true">
      <text x="10" y="21" className={css.mide} fill="#fff" fontWeight="700">
        {a.trazo.mide}
      </text>
      <path d="M10 99H196" stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" />
      <path d={s.d} pathLength={1} className={css.linea} fill="none" stroke={alerta ? "#fc9f01" : "#9ed4f5"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={s.fin[0]} cy={s.fin[1]} r="6" className={css.punta} fill={alerta ? "#fc9f01" : "#fff"} />
      {a.trazo.marcas.map((m, i) => (
        <text key={m} x={s.marcas[i][0]} y={s.marcas[i][1]} textAnchor={s.marcas[i][2]} className={css.marca} fill="#fff" fontWeight="600">
          {m}
        </text>
      ))}
    </svg>
  );
}
