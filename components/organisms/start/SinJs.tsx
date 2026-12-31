import Image from "next/image";
import datos from "@/data/diapsa-start.json";
import { CASOS, MESES, cartel } from "./medidas";

/** Sin botones que tocar: la planta al terminar el año y las dos listas. */
export default function SinJs() {
  const { sinJs, etiquetas } = datos.anio;
  return (
    <>
      <Image src={cartel(CASOS[0].id, "12")} alt={MESES[3].lector} width={1200} height={750} className="mt-4 w-full max-w-3xl" />
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{sinJs.casos}</h3>
      <ul className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
        {CASOS.map((c) => (
          <li key={c.id} className="border-t-2 border-primary pt-3">
            {c.nombre}
            <strong className="block text-2xl font-extrabold tracking-tight">{c.grande}</strong>
            {c.texto} {etiquetas.sobra}: {c.sobra}
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{sinJs.meses}</h3>
      <ol className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
        {MESES.map((m) => (
          <li key={m.id} className="border-t-2 border-primary pt-3">
            {m.mes}, {m.etapa}
            <strong className="block text-2xl font-extrabold tracking-tight">{m.titulo}</strong>
            {m.texto}
          </li>
        ))}
      </ol>
    </>
  );
}
