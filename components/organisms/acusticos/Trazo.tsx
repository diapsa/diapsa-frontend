import { RED, golpes, rafaga, zumbido, type Sonido } from "./datos";
import css from "./acusticos.module.css";

const [ANCHO, ALTO] = [600, 200];
/** Unidades de la tabla que caben de arriba abajo. */
const U = ALTO / 7;
const CICLOS = 3;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Los primeros instantes del sonido, tal como suena; en naranja, lo que antes no estaba. El alto se pone afuera. */
export default function Trazo({ s, titulo, className = "h-14" }: { s: Sonido; titulo: string; className?: string }) {
  const dura = CICLOS / RED;
  const son = s.rafagas ? golpes(s.rafagas).filter((g) => g.t < dura) : [];
  const largo = ((s.rafagas?.dura ?? 0) / 1000) * 4;
  const golpe = (t: number) => son.reduce((v, g) => (t >= g.t && t < g.t + largo * 1.6 ? v + g.amp * rafaga(t - g.t, s.rafagas!.dura) : v), 0);
  const linea = (de: number, a: number, paso: number) =>
    `M${Array.from({ length: Math.floor((a - de) / paso) + 1 }, (_, k) => de + k * paso)
      .filter((t) => t <= dura)
      .map((t) => `${r1((t / dura) * ANCHO)} ${r1(ALTO / 2 - (zumbido(s.tonos, t) + golpe(t)) * U)}`)
      .join("L")}`;
  /* el zumbido se corta donde entra cada ráfaga: ahí se dibuja más fina */
  const cortes = [0, ...son.flatMap((g) => [g.t, g.t + largo]), dura];
  const calma = cortes.flatMap((de, k) => (k % 2 || !(cortes[k + 1] > de) ? [] : [linea(de, cortes[k + 1], 0.0003)])).join("");
  return (
    <div className={`relative ${className}`}>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="none" className={`block h-full w-full overflow-visible ${css.fino}`} role="img" aria-label={titulo} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={calma} stroke="#2b78a4" strokeWidth="2.6" />
        {son.map((g) => <path key={g.t} d={linea(g.t, g.t + largo, 0.00006)} stroke="#e58a00" strokeWidth="2.8" />)}
      </svg>
      <span className={css.barre} aria-hidden="true" />
    </div>
  );
}
