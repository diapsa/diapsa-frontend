/**
 * Para un carrusel que se arrastra de lado: de la tercera ficha en adelante,
 * las fotos no se piden hasta que <FotosDespues /> avisa que la lista está
 * cerca. Siguen en el HTML con su alt, y sin JavaScript se ven como siempre.
 */
export const FOTOS_DESPUES = "[@media(scripting:enabled)]:[&:not([data-cerca])>li:nth-child(n+3)_img]:hidden";
