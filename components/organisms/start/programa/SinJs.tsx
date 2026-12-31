import type { ReactNode } from "react";
import { HOJAS, M, R, respuestas, TAREAS, tramo, type Hoja, type Nivel } from "./datos";

/** Sin botones que tocar: las seis tareas, con todo su texto. */
export function RelevoSinJs() {
  return (
    <ul className="mt-5 grid gap-x-10 gap-y-6 text-lg leading-snug lg:grid-cols-2">
      {TAREAS.map((t) => (
        <li key={t.id} className="border-t-2 border-white/60 pt-3">
          {t.nombre}
          <strong className="block text-2xl font-extrabold tracking-tight">{t.grande}</strong>
          {t.tramos.map((x) => (
            <span key={x.de} className="mt-1 block">{`${R.quien[x.quien]}, ${tramo(x).toLowerCase()}: ${x.texto}`}</span>
          ))}
          <span className="mt-1 block">{`${R.pones}: ${t.pones}`}</span>
        </li>
      ))}
    </ul>
  );
}

/** Los renglones de cada hoja, sin la nota: esa va al final de cada uno. */
const tabla = (h: Hoja): [ReactNode[], ReactNode[][]] => {
  if (h.id === "practica") return [[h.columna, ...h.tecnicas.map((t) => t.nombre)], h.filas.map((f, i) => [`${h.persona} ${i + 1}`, ...f.map((n) => h.niveles[String(n) as Nivel])])];
  if (h.id === "lista") return [h.columnas, h.filas.map((f) => [f.letra, f.equipo, f.mide, f.cada])];
  if (h.id === "ruta") {
    const meses = [3, 4, 5, 6];
    const lee = (l: [number, number | null][], m: number, decimales: number) => l.find(([mes]) => mes === m)?.[1]?.toFixed(decimales) ?? "";
    return [[h.titulo, ...meses.map((m) => `${h.mes} ${m}`), ""], h.paradas.map((p) => [`${p.equipo}. ${p.punto}. ${p.tecnica}. ${p.grafica}, ${p.unidad}`, ...meses.map((m) => lee(p.lecturas, m, p.limite ? 1 : 0)), p.estado])];
  }
  return [[h.titulo, "", h.meta, ""], h.indicadores.map((i) => [`${i.nombre}. ${i.cuenta.replace(/ Cada cuadro.*$/, "")}`, `${i.valor} %`, `${i.meta} %`, i.estado])];
};
const pie = (h: Hoja): string[] => (h.id === "lista" ? [h.cuentas[0].map(([letra, n]) => `${n} ${letra}`).join(", ") + ".", ...h.pie, h.junto] : h.id === "ruta" ? [`${h.miden}.`] : h.id === "tablero" ? [h.pie] : []);
const nombres = (h: Hoja): string[] => (h.id === "practica" ? h.tecnicas : h.id === "tablero" ? h.indicadores : []).map((x) => x.nombre).concat(h.id === "lista" ? h.filas.map((f) => f.equipo) : h.id === "ruta" ? h.paradas.map((p) => p.equipo) : []);

/** Las cuatro hojas una bajo otra, como tablas y con lo que contesta su nota. */
export function MesaSinJs() {
  return (
    <div className="mt-6 grid grid-cols-1 gap-9">
      {HOJAS.map((h, i) => {
        const [columnas, filas] = tabla(h);
        return (
          <div key={h.id} className="border-t-2 border-primary pt-3">
            <h3 className="text-2xl font-extrabold tracking-tight">{h.titulo}</h3>
            <p className="text-lg">{`${M.etapa} ${i + 1}, ${h.etapa.toLowerCase()}. ${h.detalle}.`}</p>
            <div role="region" aria-label={h.titulo} tabIndex={0} className="mt-3 overflow-x-auto bg-white p-4">
              <table className="w-full min-w-[34rem] border-collapse text-left text-base">
                <thead>
                  <tr className="border-b-2 border-primary align-bottom">
                    {columnas.map((c, k) => (
                      <th key={k} scope="col" className="py-2 pr-4 font-bold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filas.map((f, k) => (
                    <tr key={k} className="border-b border-primary/25 align-top">
                      {f.map((v, n) => (
                        <td key={n} className="py-2 pr-4">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-3 grid gap-x-10 gap-y-2 text-lg leading-snug lg:grid-cols-2">
              {respuestas(h).map((r, k) => (
                <li key={k}>
                  {nombres(h)[k]}: <strong>{r.nota}</strong> {r.texto}
                </li>
              ))}
            </ul>
            {pie(h).map((t) => (
              <p key={t} className="mt-2 text-lg leading-snug">
                {t}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}
