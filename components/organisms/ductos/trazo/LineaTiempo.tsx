import { NBSP } from "../../ultrasonido/textos";
import { TEXTOS, type DatosEvento, type Modo } from "./tipos";
import css from "./trazo.module.css";

const { marca, lectorLinea: lector } = TEXTOS;
/** De los tres momentos de la línea a su lugar, en por ciento. */
const en = (p: number) => (p / 2) * 100;

const lee = ({ linea: [uno, dos, tres], patrulla }: DatosEvento, modo: Modo) =>
  (modo === "vigilancia" ? lector.vigilancia : patrulla.punto === null ? lector.nunca : lector.patrulla)
    .replaceAll("{uno}", uno)
    .replaceAll("{dos}", dos)
    .replaceAll("{tres}", tres)
    .replaceAll("{punto}", [uno, dos, tres][patrulla.punto ?? 0]);

/**
 * En qué momento se entera. Al pasar de patrulla a equipo la marca se
 * recorre hacia el principio y deja su contorno donde estaba.
 */
export default function LineaTiempo({ evento: e, modo }: { evento: DatosEvento; modo: Modo }) {
  const vigila = modo === "vigilancia";
  const antes = e.patrulla.punto;
  const ciego = !vigila && antes === null;
  const donde = en(vigila ? e.vigilancia.punto : (antes ?? 2));
  return (
    <div role="img" aria-label={lee(e, modo)} className={css.tiempo}>
      <div aria-hidden="true">
        <div className={css.marcas}>
          {vigila && (
            <p key={e.id} className={css.contorno} data-lado={antes === 1 ? undefined : "fin"} style={{ left: `${en(antes ?? 2)}%` }}>
              {antes === null ? marca.ciega : marca.antes}
            </p>
          )}
          {/* la marca es siempre la misma: por eso se ve recorrerse */}
          <p className={css.marca} data-hueca={ciego || undefined} style={{ left: `${donde}%`, transform: `translateX(-${donde}%)` }}>
            {ciego ? marca.nunca : vigila ? marca.equipo : marca.aqui}
            <span className={css.pico} style={{ left: `${donde}%`, transform: `translateX(-${donde}%)` }} />
          </p>
        </div>
        <div className={css.riel}>
          <span className={css.gana} style={{ left: `${donde}%`, right: `${100 - (vigila ? en(antes ?? 2) : donde)}%` }} />
          {[0, 50, 100].map((x) => (
            <span key={x} className={css.punto} style={{ left: `${x}%` }} />
          ))}
        </div>
        <ol className={css.momentos}>
          {e.linea.map((m) => (
            <li key={m}>{NBSP(m)}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
