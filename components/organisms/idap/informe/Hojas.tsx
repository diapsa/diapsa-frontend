import Image from "next/image";
import { NBSP } from "../../ultrasonido/textos";
import type { Estado } from "../datos";
import { Sello } from "../signos";
import { DeLado, LUGAR, Paso, Termica, Ultrasonido, Vibracion } from "./Dibujos";
import T from "./textos.json";
import css from "./informe.module.css";

const { equipo: E, medido: M, tiene: Q, hacer: H } = T;
const GRAFICA = { vibracion: <Vibracion />, termica: <Termica />, ultrasonido: <Ultrasonido /> };

/** 1. Qué máquina es y qué tan grave está. */
const Equipo = () => (
  <>
    <div className={css.ficha}>
      <div className={css.foto}>
        {/* el mismo archivo que usa la foto térmica de la hoja 2: baja una sola vez */}
        <Image src={E.imagen.src} alt={E.imagen.alt} fill unoptimized className="object-cover object-[30%_60%]" />
      </div>
      <div className={css.datos}>
        <h3>{E.nombre}</h3>
        <dl>
          {E.datos.map(([que, valor]) => (
            <div key={que}>
              <dt>{que}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
          {E.tecnicas.map(([que, estado]) => (
            <div key={que} className={css.tecnica}>
              <dt>{que}</dt>
              <dd>
                <Sello de={estado as Estado} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
    <dl className={css.dictamen}>
      <div>
        <dt>{E.estado[0]}</dt>
        <dd>
          <Sello de={E.estado[1] as Estado} className={css.grande} />
        </dd>
      </div>
      {E.dictamen.map(([que, valor]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  </>
);

/** 2. Del rodamiento salen las tres pruebas. */
const Medido = () => (
  <div className={css.medido}>
    <h3>{M.titulo}</h3>
    <div className={css.maquina}>
      <ul>
        {M.puntos.map(([punto, valor], i) => (
          <li key={punto} style={{ left: LUGAR[i] }} className={i === 2 ? css.malo : undefined}>
            <span className="sr-only">{punto}: </span>
            {valor}
            <span className="sr-only"> {M.unidad}</span>
          </li>
        ))}
      </ul>
      <span aria-hidden="true" className={css.unidad}>
        {M.unidad}
      </span>
      <DeLado className="w-full" />
    </div>
    <div aria-hidden="true" className={css.reparte} />
    <ul className={css.pruebas}>
      {M.evidencia.map(([cual, tecnica, valor, estado]) => (
        <li key={cual}>
          <div className={css.grafica}>{GRAFICA[cual as keyof typeof GRAFICA]}</div>
          <p>
            <span>
              {tecnica}
              <b>{NBSP(valor)}</b>
            </span>
            <Sello de={estado as Estado} className={css.sello} />
          </p>
        </li>
      ))}
    </ul>
  </div>
);

/** 3. El hallazgo, y en qué escalón de su evolución va. */
const Tiene = () => (
  <div className={css.tiene}>
    <h3>{Q.titulo}</h3>
    <dl>
      <div>
        <dt>{Q.detalle[0]}</dt>
        <dd>{NBSP(Q.detalle[1])}</dd>
      </div>
      <div>
        <dt>{Q.estado[0]}</dt>
        <dd>
          <Sello de={Q.estado[1] as Estado} />
        </dd>
      </div>
    </dl>
    <h4>{Q.evolucion}</h4>
    <ol className={css.escalera}>
      {Q.escalones.map((e, i) => (
        <li key={e} aria-current={i === 3 ? "step" : undefined}>
          {i === 3 && (
            <span className={css.aqui}>
              {Q.aqui}
              <svg viewBox="0 0 20 24" aria-hidden="true">
                <path d="M10 2v19M3 14l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
          <span className={css.peldano}>{e}</span>
        </li>
      ))}
    </ol>
  </div>
);

/** 4. Tres pasos, en orden. */
const Hacer = () => (
  <div className={css.hacer}>
    <h3>{H.titulo}</h3>
    <ol>
      {H.pasos.map(([que, porque], i) => (
        <li key={que}>
          <span aria-hidden="true" className={css.numero}>
            {i + 1}
          </span>
          <p>
            <b>{NBSP(que)}</b>
            {NBSP(porque)}
          </p>
          <Paso n={i} className={css.paso} />
        </li>
      ))}
    </ol>
  </div>
);

export const CONTENIDO = [Equipo, Medido, Tiene, Hacer];
