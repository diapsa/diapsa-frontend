import { getImageProps } from "next/image";

/** Los teléfonos en vertical: ahí la apertura es más alta que ancha. */
const TELEFONO = "(max-width: 27rem)";

interface FotoAperturaProps {
  src: string;
  /**
   * La misma foto recortada a lo alto, para teléfonos. Es una franja completa de
   * arriba a abajo, cortada en la misma proporción que el object-position de
   * `className`: así se ve exactamente el mismo encuadre sin bajar los lados.
   */
  celular: string;
  alt: string;
  sizes: string;
  className?: string;
}

/** Foto de fondo de una apertura, que es la imagen principal de su página. */
export default function FotoApertura({ src, celular, alt, sizes, className }: FotoAperturaProps) {
  const comun = { alt, fill: true, loading: "eager", fetchPriority: "high" } as const;
  const { props: ancha } = getImageProps({ ...comun, src, sizes, className });
  const { props: alta } = getImageProps({ ...comun, src: celular, sizes: "100vw" });
  return (
    <picture>
      <source media={TELEFONO} srcSet={alta.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- el alt y el optimizador vienen en getImageProps */}
      <img {...ancha} />
    </picture>
  );
}
