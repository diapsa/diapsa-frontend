import type { ReactNode } from "react";
import { ESTADOS } from "../datos";
import { C, FECHAS, llena, P, PROGRAMA, PUNTOS, total, TRIMESTRES, ZONAS } from "./datos";

/** En celular la tabla se desliza de lado, también con el teclado. */
const Tabla = ({ nombre, columnas, filas }: { nombre: string; columnas: string[]; filas: ReactNode[][] }) => (
  <div role="region" aria-label={nombre} tabIndex={0} className="mt-3 overflow-x-auto">
    <table className="w-full min-w-[40rem] border-collapse text-left text-base">
      <thead>
        <tr className="border-b-2 border-current">
          {columnas.map((c) => (
            <th key={c} scope="col" className="py-2 pr-4 font-bold">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((f, i) => (
          <tr key={i} className="border-b border-current/30 align-top">
            {f.map((v, k) => (
              <td key={k} className="py-2 pr-4">
                {v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Parte = ({ nombre, grande, texto, children }: { nombre: string; grande?: string; texto?: string; children: ReactNode }) => (
  <div className="border-t-2 border-current pt-3">
    <h3 className="text-xl font-extrabold">{nombre}</h3>
    {grande && <p className="text-2xl font-extrabold tracking-tight">{grande}</p>}
    {texto && <p className="text-lg">{texto}</p>}
    {children}
  </div>
);

const Lista = ({ de }: { de: [string, string, string?][] }) => (
  <ul className="mt-3 grid gap-x-10 gap-y-3 text-lg leading-snug lg:grid-cols-2">
    {de.map(([a, b, c]) => (
      <li key={a + b}>
        <strong className="block">
          {a}: {b}
        </strong>
        {c}
      </li>
    ))}
  </ul>
);

/** Sin botones que tocar, los cuatro apartados completos uno debajo de otro. */
export function PlataformaSinJs() {
  const { historial: h, rutas: r, salud: s, comparar: c } = P;
  const hallazgos = ZONAS.flatMap((z) => z.hallazgos.map((x) => ({ ...x, zona: z.zona })));
  return (
    <div className="mt-6 grid grid-cols-1 gap-9">
      <Parte nombre={`${P.capitulos[0].nombre}. ${h.titulo}`} grande={h.grande} texto={`${h.motor_detalle[0]} ${h.motor_detalle[1]}`}>
        <Tabla
          nombre={h.titulo}
          columnas={[P.sin_js.fecha, ...h.renglones.map((x) => x.join(", ")), ...h.rotulos]}
          filas={FECHAS.map((f) => [f.fecha, ...(f.lecturas.bomba?.map(([v, e]) => `${v}, ${ESTADOS[e]}`) ?? [h.reparacion, "", ""]), ...f.detalle])}
        />
      </Parte>
      <Parte nombre={`${P.capitulos[1].nombre}. ${r.toca.titulo}`} texto={r.toca.pie}>
        <Lista
          de={r.toca.meses.map((m, i) => {
            const t = total(PROGRAMA[i]);
            const nota = [t.faltan ? llena(P.sin_js.faltaron, { n: t.faltan }) : "", t.ademas ? llena(P.sin_js.ademas, { n: t.ademas }) : ""].filter(Boolean).join(". ");
            return [m.mes, m.grande, nota ? `${m.texto} ${nota}.` : m.texto];
          })}
        />
      </Parte>
      <Parte nombre={r.pendiente.titulo} grande={r.pendiente.grande} texto={r.pendiente.texto}>
        <Tabla
          nombre={r.pendiente.titulo}
          columnas={[r.pendiente.titulo, ...r.pendiente.encabezados, ""]}
          filas={hallazgos.map((x) => [`${x.equipo}. ${x.zona}`, ESTADOS[x.estado], ESTADOS[x.despues], x.despues === "bueno" ? r.pendiente.resuelto : r.pendiente.permanece])}
        />
      </Parte>
      <Parte nombre={`${P.capitulos[2].nombre}. ${s.titulo}`}>
        <Lista de={s.fallas.map((f, i) => [f.falla, f.grande, `${f.texto} ${hallazgos.filter((x) => x.falla === i).map((x) => `${x.equipo}, ${x.zona}`).join(". ")}.`])} />
      </Parte>
      <Parte nombre={`${P.capitulos[3].nombre}. ${c.titulo}`} texto={c.pie}>
        <Lista de={c.fechas.map((f) => [f.fecha, f.grande, f.texto])} />
        <Tabla nombre={c.titulo} columnas={[c.unidad, ...c.fechas.flatMap((f) => c.bombas.map((b) => `${b}, ${f.fecha}`))]} filas={c.puntos.map((p, i) => [p, ...PUNTOS.flatMap((f) => f[i].map((v) => v.toFixed(1)))])} />
      </Parte>
      <p className="text-sm">{P.rotulo}</p>
    </div>
  );
}

/** Los seis trimestres con sus indicadores, en tabla. */
export function ConfiabilidadSinJs() {
  return (
    <>
      <Lista de={C.opciones.map((o) => [o.boton, `${o.numeros.join(` ${C.a} `)} ${o.unidad}`, `${o.comentario} ${o.que_es} ${o.cuenta}`])} />
      <Tabla
        nombre={C.sin_js.columnas[0]}
        columnas={C.sin_js.columnas}
        filas={TRIMESTRES.map((t, i) => [C.trimestres[i], t.mtbf, t.mttr, `${t.disponible} %`, `${t.correctivo} %`, `${100 - t.correctivo} %`])}
      />
    </>
  );
}
