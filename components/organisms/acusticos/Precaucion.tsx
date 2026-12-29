/** Rombo con admiración: la forma avisa igual que el color. */
export default function Precaucion({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="-24 -24 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M0 -22L22 0L0 22L-22 0z" fill="#fc9f01" stroke="#002e46" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M0 -10V3M0 9.4V9.5" stroke="#002e46" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
