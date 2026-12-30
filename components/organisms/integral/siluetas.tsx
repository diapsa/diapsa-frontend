import type { ReactNode } from "react";
import type { PideIntegral } from "@/types/servicio";

export type Silueta = PideIntegral["tipo"];

/** Las máquinas del tablero en una sola tinta, con sus huecos; miden 40 por 40. */
export const SILUETAS: Record<Silueta, ReactNode> = {
  motor: (
    <>
      <path d="M8 10H27V27H8ZM28.5 10.6H32Q34.5 10.6 34.5 13.4V23.6Q34.5 26.4 32 26.4H28.5ZM2 16.6H6.6V20.6H2ZM11 28.4H24.6L26.6 33H9Z" />
      <path d="M11 14.2H24M11 18.5H24M11 22.8H24" fill="none" stroke="var(--hueco)" strokeWidth="1.7" />
    </>
  ),
  bomba: (
    <>
      <path d="M2 14.4H15V25H2ZM16.4 18H22V21.6H16.4ZM4 26.4H13V31H4ZM30.4 10.6V6H27.8V3H38V6H35.4V11.6A10 10 0 1 1 30.4 10.6ZM24.4 31.6H36.4V34H24.4Z" />
      <circle cx="30.4" cy="20.6" r="4.2" fill="var(--hueco)" />
      <path d="M4.6 17.6H12.4M4.6 21.6H12.4" fill="none" stroke="var(--hueco)" strokeWidth="1.6" />
    </>
  ),
  ventilador: (
    <>
      <path d="M20 3.4A15.4 15.4 0 1 1 5.6 24.2V9H2.4V3.4ZM12 34.6H28L30 37.4H10Z" />
      <circle cx="20" cy="18.8" r="10" fill="var(--hueco)" />
      <path d="M20 18.8C16 15 17 10.4 21 9.8C22.6 13 22.6 16 20 18.8ZM20 18.8C25.2 17.2 28.6 20.4 27.2 24.2C23.6 24.4 21 22.4 20 18.8ZM20 18.8C18.8 24 14.4 25.4 11.8 22.4C13.4 19.2 16.4 17.8 20 18.8Z" />
    </>
  ),
  compresor: (
    <>
      <path d="M5 21.6H35Q38.4 21.6 38.4 26.6Q38.4 31.6 35 31.6H5Q1.6 31.6 1.6 26.6Q1.6 21.6 5 21.6ZM8 33H12V36.4H8ZM28 33H32V36.4H28ZM6 12.4H17V20H6ZM20.6 8.6H33.4V20H20.6ZM22.4 4H31.6V7.2H22.4Z" />
      <path d="M22.6 11.8H31.4M22.6 14.4H31.4M22.6 17H31.4" fill="none" stroke="var(--hueco)" strokeWidth="1.3" />
    </>
  ),
  reductor: (
    <>
      <path d="M9.4 7H30.6V17.2H33.4V20.6H30.6V32H34V35H6V32H9.4V20.6H6.6V17.2H9.4ZM1.4 16.8H5.4V21H1.4ZM34.6 16.8H38.6V21H34.6ZM14.6 4H25.4V6H14.6Z" />
      <path d="M9.4 18.9H30.6M15 21.6V31M20 21.6V31M25 21.6V31" fill="none" stroke="var(--hueco)" strokeWidth="1.5" />
    </>
  ),
};
