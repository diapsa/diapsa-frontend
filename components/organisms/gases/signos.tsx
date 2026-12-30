/** Los dos signos del calendario: la muestra y el aviso. Van en la tinta de su texto. */
export function Marca({ de, className = "h-6 w-6" }: { de: "muestra" | "aviso"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {de === "muestra" ? (
        <>
          <path d="M8.5 6.5H15.5V17Q15.5 18.5 14 18.5H10Q8.5 18.5 8.5 17ZM12 18.5V22.5M12 6.5V2.5M8.5 2.2H15.5M6.4 6.5H17.6" />
          <path d="M9.6 11.6H14.4V17.4H9.6Z" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <path d="M5 17.5Q7 15.6 7 11A5 5 0 0 1 17 11Q17 15.6 19 17.5Z" fill="currentColor" />
          <path d="M12 3.4V5M10.2 20.6A2.2 2.2 0 0 0 13.8 20.6" />
        </>
      )}
    </svg>
  );
}
