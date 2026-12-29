import { CATORCE, DESDE } from "./datos";

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Un bloque por día. Los que crecen van en naranja y rayados. */
export default function Dias({ cuenta, textos, titulo }: { cuenta: string; textos: [string, string]; titulo: string }) {
  const [W, H, piso] = [420, 104, 102];
  const paso = W / CATORCE.length;
  const b = paso * 0.62;
  return (
    <div className="text-sm font-bold leading-tight text-gray-600">
      <p aria-hidden="true" className="mb-1.5">{cuenta}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={titulo}>
        <defs>
          <pattern id="au-dias" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0H8V8H0z" fill="#fc9f01" />
            <path d="M0 0V8" stroke="#002e46" strokeWidth="2.4" opacity=".5" />
          </pattern>
        </defs>
        {CATORCE.map((v, k) => {
          const x = r1(k * paso + (paso - b) / 2);
          const h = r1((v / 44) * 94);
          const [cara, tapa, lado] = k >= DESDE ? ["url(#au-dias)", "#ffd48a", "#b66f00"] : ["#5b9cc4", "#bfe0f1", "#1c587c"];
          return (
            <g key={k}>
              <path d={`M${x} ${piso}v${-h}h${r1(b)}v${h}z`} fill={cara} />
              <path d={`M${x} ${r1(piso - h)}l5 -4h${r1(b)}l-5 4z`} fill={tapa} />
              <path d={`M${r1(x + b)} ${piso}v${-h}l5 -4v${h}z`} fill={lado} />
            </g>
          );
        })}
        <path d={`M0 ${piso}H${W}`} stroke="#002e46" strokeWidth="2.4" />
      </svg>
      <p className="mt-1 flex justify-between" aria-hidden="true"><span>{textos[0]}</span><span>{textos[1]}</span></p>
    </div>
  );
}
