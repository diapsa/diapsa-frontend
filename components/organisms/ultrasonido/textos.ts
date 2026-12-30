/** Junta la última palabra corta con la anterior, y cada cifra con lo que mide, para que no queden solas. */
export const NBSP = (t: string) => t.replace(/(\d) (?=\S)/g, "$1\u00a0").replace(/ (\S{1,6})$/, "\u00a0$1");
export const pon = (t: string, clave: string, v: string | number) => t.replace(`{${clave}}`, String(v));
