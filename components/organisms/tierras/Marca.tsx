/** Cumple: círculo verde con palomita. No cumple: rombo rojo con equis. El mismo sello de los dibujos, para usarlo junto al texto. */
export default function Marca({ cumple, className = "h-7 w-7" }: { cumple: boolean; className?: string }) {
  return (
    <svg viewBox="-23 -23 46 46" className={`shrink-0 ${className}`} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {cumple ? <circle r="19" fill="#15803d" stroke="#fff" strokeWidth="3" /> : <path d="M0 -21L21 0L0 21L-21 0z" fill="#c81e1e" stroke="#fff" strokeWidth="3" />}
      <path d={cumple ? "M-8 .7L-2.4 6.4L8.6 -5.8" : "M-6 -6L6 6M6 -6L-6 6"} fill="none" stroke="#fff" strokeWidth="4.2" />
    </svg>
  );
}
