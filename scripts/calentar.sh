#!/usr/bin/env bash
# Abre una vez las páginas que piden sus datos al CMS, para que ya estén
# guardadas cuando llegue la primera visita. uso: calentar.sh <base>
#
# Una compilación nueva empieza sin esas copias. A quien abría primero una ficha
# le tocaba esperar al CMS, y si tardaba más de 10 s veía un error (2026-12-30).
# desplegar.sh lo corre en la prueba interna: las copias quedan en la carpeta
# nueva y salen en línea con ella.
#
# Nunca detiene una publicación: lo que no se pueda abrir se queda como antes,
# para su primer visitante.
set -uo pipefail

BASE="${1:?falta la direccion, por ejemplo http://127.0.0.1:3059}"
LIMITE="${LIMITE:-240}" # segundos en total
PAUSA="${PAUSA:-1.3}"   # el CMS acepta 60 por minuto; se deja lugar al sitio en línea

rutas() {
  curl -s -m 20 "$BASE/sitemap.xml" | grep -oE '<loc>[^<]+' | sed -E 's|<loc>https?://[^/]+||'
  # Los casos de éxito no vienen en el mapa del sitio.
  curl -s -m 20 "$BASE/casos-exito" | grep -oE 'href="/casos-exito/[^"?#]+' | sed 's|href="||'
}
mapfile -t FALTAN < <(rutas | tr -d '\r' | grep -E '^/(productos|cursos|blog|casos-exito)/' | sort -u)

TOTAL=${#FALTAN[@]}
FIN=$((SECONDS + LIMITE))
# Dos vueltas: la segunda solo para lo que el CMS no contestó a la primera.
for vuelta in 1 2; do
  QUEDAN=()
  for ruta in ${FALTAN[@]+"${FALTAN[@]}"}; do
    if [ "$SECONDS" -ge "$FIN" ]; then QUEDAN+=("$ruta"); continue; fi
    r="$(curl -s -o /dev/null -m 25 -D - -w 'codigo:%{http_code}' "$BASE$ruta" | tr -d '\r')"
    if [[ "$r" != *codigo:200 ]]; then QUEDAN+=("$ruta"); fi
    # Las que ya estaban guardadas no le pidieron nada al CMS: sin pausa.
    if ! grep -qi '^x-nextjs-cache: HIT' <<< "$r"; then sleep "$PAUSA"; fi
  done
  FALTAN=(${QUEDAN[@]+"${QUEDAN[@]}"})
  if [ ${#FALTAN[@]} -eq 0 ] || [ "$SECONDS" -ge "$FIN" ]; then break; fi
done

echo "Páginas abiertas de antemano: $((TOTAL - ${#FALTAN[@]})) de $TOTAL"
if [ ${#FALTAN[@]} -gt 0 ]; then printf '  sin abrir: %s\n' "${FALTAN[@]:0:10}"; fi
exit 0
