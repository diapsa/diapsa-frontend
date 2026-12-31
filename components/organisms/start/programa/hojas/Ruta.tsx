import type { Estado, HojaRuta, Parada, Tocable } from "../datos";
import css from "../mesa.module.css";
import { Signo, type Marca } from "../signos";

const MARCA: Record<Estado, Marca> = { Bien: "bien", Precaución: "precaucion", Pendiente: "pendiente" };
/** Todas las gráficas van de 0 a 6 y del mes 3 al 6: así se comparan de un vistazo. */
const TOPE = 6;
const x = (mes: number) => 6 + ((mes - 3) / 3) * 82;
const y = (v: number) => 100 - (v / TOPE) * 100;

/** Las lecturas de un punto, mes con mes. */
function Grafica({ parada: p, mes }: { parada: Parada; mes: string }) {
  const medidas = p.lecturas.filter((l): l is [number, number] => l[1] !== null);
  const [ultimo, valor] = p.lecturas[p.lecturas.length - 1];
  const alto = valor ?? medidas[medidas.length - 1][1];
  const lector = `${p.grafica}, ${p.unidad}. ${p.lecturas.map(([m, v]) => `${mes} ${m}: ${v === null ? p.estado : v.toFixed(p.limite ? 1 : 0)}`).join(". ")}. ${p.estado}.`;
  return (
    <figure className={css.grafica}>
      <figcaption>
        <strong>{p.grafica}</strong>, {p.unidad}
      </figcaption>
      <div role="img" aria-label={lector} className={css.lienzo}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[0, 2, 4, 6].map((v) => (
            <path key={v} d={`M0 ${y(v)}H100`} className={v ? css.guia : css.piso} />
          ))}
          {p.limite && <path d={`M0 ${y(p.limite)}H100`} className={css.limite} />}
          <path d={`M${medidas.map(([m, v]) => `${x(m)} ${y(v)}`).join("L")}`} className={css.linea} />
        </svg>
        {p.limite && (
          <span className={css.rotuloLimite} style={{ top: `${y(p.limite)}%` }}>
            {p.limiteTexto}
          </span>
        )}
        {medidas.map(([m, v], i) => (
          <span key={m} className={css.punto} data-sube={(medidas[i + 1]?.[1] ?? v) - v > 1 || undefined} data-ultimo={m === ultimo || undefined} style={{ left: `${x(m)}%`, top: `${y(v)}%` }}>
            <b>{v.toFixed(p.limite ? 1 : 0)}</b>
          </span>
        ))}
        {valor === null && <span className={css.hueco} style={{ left: `${x(ultimo)}%`, top: `${y(alto)}%` }} />}
        <span className={css.estado} data-hueco={valor === null || undefined} style={{ left: `${x(ultimo)}%`, top: `${y(alto)}%` }}>
          <Signo de={MARCA[p.estado]} />
          {p.estado}
        </span>
        {[3, 4, 5, 6].map((m) => (
          <span key={m} className={css.mes} style={{ left: `${x(m)}%` }}>
            {m === 3 ? (
              <>
                <i>{mes} </i>3
              </>
            ) : (
              m
            )}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** Hoja de ruta: se toca una parada y se ven las lecturas de ese punto. */
export default function Ruta({ hoja, tocado, alTocar }: Tocable<HojaRuta>) {
  const p = hoja.paradas[tocado];
  return (
    <div className={css.ruta}>
      <div className={css.paradas}>
        {hoja.paradas.map((q, i) => (
          <button key={q.equipo} type="button" aria-pressed={i === tocado} onClick={() => alTocar(i)}>
            <span className={css.numero} aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong>{q.equipo}</strong>
              <span className={css.donde}>
                {q.punto}
                <br />
                {q.tecnica}
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className={css.lecturas}>
        <p className={css.aqui}>
          <strong>{p.punto}</strong>
          <br />
          {p.tecnica}
        </p>
        <Grafica key={p.equipo} parada={p} mes={hoja.mes} />
      </div>
      <p className={css.miden}>{hoja.miden}</p>
    </div>
  );
}
