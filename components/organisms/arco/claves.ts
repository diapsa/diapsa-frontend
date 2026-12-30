import type { ReactNode } from "react";
import type { ClaveTablero } from "@/types/servicio";

/** Un dibujo por tablero y, si la protección puede disparar más rápido, otro con lo que cambia. */
export type Escenas = Record<string, ReactNode>;
export const claveEscena = (id: ClaveTablero, rapida: boolean) => (rapida ? `${id}-rapida` : id);
