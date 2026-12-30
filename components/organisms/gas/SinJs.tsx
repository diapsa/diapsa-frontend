import datos from "@/data/deteccion-gas.json";
import { decide, type Base, type Eleccion } from "./decide";

const { toca } = datos;

/** Sin botones que tocar, las cinco respuestas en lista. */
export default function SinJs() {
  const casos: { que: string; e: Eleccion }[] = [...toca.opciones.map((o) => ({ que: o.boton.join(" "), e: { base: o.id as Base, punto: false } })), { que: toca.punto.boton.join(" "), e: { punto: true } }];
  return (
    <ul className="mt-5 grid gap-5 text-lg leading-snug lg:grid-cols-2">
      {casos.map(({ que, e }) => {
        const r = decide(e);
        return (
          <li key={que} className="border-t-2 border-primary pt-3">
            {que}
            <strong className="block text-2xl font-extrabold tracking-tight">{r.grande}</strong>
            {[r.texto, r.vigila, r.salvedad].filter(Boolean).join(" ")}
          </li>
        );
      })}
    </ul>
  );
}
