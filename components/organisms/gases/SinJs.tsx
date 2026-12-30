import type { ServiceGases } from "@/types/servicio";
import { decide } from "./decide";

/** Sin JavaScript no hay hojas que pasar: los siete meses se leen seguidos. */
export function MesesSinJs({ calendario: c }: { calendario: ServiceGases["calendario"] }) {
  return (
    <ol className="grid gap-x-6 gap-y-4 border-2 border-t-0 border-primary px-3 py-4 text-lg leading-snug max-lg:-mx-3 lg:grid-cols-2 lg:px-5">
      {c.meses.map((m) => (
        <li key={m.nombre}>
          <strong className="font-extrabold">
            {m.nombre}. {m.grande.join(" ")}
          </strong>
          <span className="block">
            {c.sin}: {m.sin.papel}, {m.sin.dice}. {m.sin.texto}
          </span>
          <span className="block">
            {c.con}: {m.con.dice}. {m.con.texto}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Sin botones que tocar, las cuatro respuestas en lista. */
export function CualSinJs({ cual }: { cual: ServiceGases["cual"] }) {
  const boton = (id: string) => cual.opciones.find((o) => o.id === id)!.boton;
  const casos = [
    { que: `${boton("planta")}, ${boton("solo").toLowerCase()} o ${boton("horno").toLowerCase()}`, da: { ...cual.respuestas.monitor, textos: [cual.salvo.cubre], urge: false } },
    { que: boton("gases"), da: decide(cual, ["gases"]) },
    { que: boton("seco"), da: decide(cual, ["seco"]) },
    { que: boton("nada"), da: decide(cual, ["nada"]) },
  ];
  return (
    <ul className="mt-5 grid gap-5 text-lg leading-snug lg:grid-cols-2">
      {casos.map(({ que, da }) => (
        <li key={que} className="border-t-2 border-primary pt-3">
          {que}
          <strong className="block text-2xl font-extrabold tracking-tight">{da.grande}</strong>
          {da.textos.join(" ")}
          {da.urge && <span className="mt-2 block font-bold">{cual.urge}</span>}
        </li>
      ))}
    </ul>
  );
}
