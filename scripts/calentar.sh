#!/usr/bin/env bash
# Abre una vez las páginas que piden sus datos al CMS, para que ya estén
# guardadas cuando llegue la primera visita. uso: calentar.sh <base>
#
# Una compilación nueva empieza sin esas copias. A quien abría primero una ficha
# le tocaba esperar al CMS, y si tardaba más de 10 s veía un error (2026-12-30).
# desplegar.sh lo corre en la prueba interna: las copias quedan en la carpeta
# nueva y salen en línea con ella.
#
# Al final pide también, en los tamaños de celular, la imagen principal de cada
# página: la primera vez que se pide un tamaño, el servidor lo tiene que hacer.
#
# Nunca detiene una publicación: lo que no se pueda abrir se queda como antes,
# para su primer visitante.
set -uo pipefail

BASE="${1:?falta la direccion, por ejemplo http://127.0.0.1:3059}"
LIMITE="${LIMITE:-240}" # segundos en total
PAUSA="${PAUSA:-1.3}"   # el CMS acepta 60 por minuto; se deja lugar al sitio en línea
LIMITE_IMAGENES="${LIMITE_IMAGENES:-60}" # segundos aparte, solo para las imágenes

rutas() {
  curl -s -m 20 "$BASE/sitemap.xml" | grep -oE '<loc>[^<]+' | sed -E 's|<loc>https?://[^/]+||'
  # Los casos de éxito no vienen en el mapa del sitio.
  curl -s -m 20 "$BASE/casos-exito" | grep -oE 'href="/casos-exito/[^"?#]+' | sed 's|href="||'
}
mapfile -t TODAS < <(rutas | tr -d '\r' | sort -u)
mapfile -t FALTAN < <(printf '%s\n' ${TODAS[@]+"${TODAS[@]}"} | grep -E '^/(productos|cursos|blog|casos-exito)/')

# De una página que llega por la entrada saca las imágenes que pide desde el
# principio, en los cuatro anchos que usan los celulares: las precargadas y las que
# llevan recorte propio de celular (<picture>), que no se precargan.
imagenes() {
  grep -oiE '<link[^>]+as="image"[^>]*>|<source[^>]+srcset=[^>]+>|<img[^>]+fetchpriority="high"[^>]*>' \
    | grep -oE '/_next/image\?url=[^" ]+&amp;w=(750|828|1080|1320)&amp;q=[0-9]+' \
    | sed 's/&amp;/\&/g'
}
IMAGENES=""

TOTAL=${#FALTAN[@]}
FIN=$((SECONDS + LIMITE))
# Dos vueltas: la segunda solo para lo que el CMS no contestó a la primera.
for vuelta in 1 2; do
  QUEDAN=()
  for ruta in ${FALTAN[@]+"${FALTAN[@]}"}; do
    if [ "$SECONDS" -ge "$FIN" ]; then QUEDAN+=("$ruta"); continue; fi
    r="$(curl -s -m 25 -D - -w 'codigo:%{http_code}' "$BASE$ruta" | tr -d '\r')"
    if [[ "$r" != *codigo:200 ]]; then QUEDAN+=("$ruta"); else IMAGENES+="$(imagenes <<< "$r")"$'\n'; fi
    # Las que ya estaban guardadas no le pidieron nada al CMS: sin pausa.
    if ! grep -qi '^x-nextjs-cache: HIT' <<< "$r"; then sleep "$PAUSA"; fi
  done
  FALTAN=(${QUEDAN[@]+"${QUEDAN[@]}"})
  if [ ${#FALTAN[@]} -eq 0 ] || [ "$SECONDS" -ge "$FIN" ]; then break; fi
done

echo "Páginas abiertas de antemano: $((TOTAL - ${#FALTAN[@]})) de $TOTAL"
if [ ${#FALTAN[@]} -gt 0 ]; then printf '  sin abrir: %s\n' "${FALTAN[@]:0:10}"; fi

# pide <segundos> <ruta> [más opciones de curl]: sin pasarse de lo que queda.
pide() {
  local tope="$1" ruta="$2" queda=$((FIN - SECONDS))
  shift 2
  if [ "$queda" -le 0 ]; then return 1; fi
  if [ "$queda" -lt "$tope" ]; then tope="$queda"; fi
  curl -sg -m "$tope" "$@" "$BASE$ruta"
}

calienta_imagenes() {
  local ruta url tipo lista=() propias="" hechas=0
  FIN=$((SECONDS + LIMITE_IMAGENES))
  # Primero la portada, los servicios y las industrias, que arriba no se abren.
  for ruta in / ${TODAS[@]+"${TODAS[@]}"}; do
    if [[ "$ruta" =~ ^/(productos|cursos|blog|casos-exito)/ ]]; then continue; fi
    propias+="$(pide 8 "$ruta" | imagenes)"$'\n'
  done
  mapfile -t lista < <(printf '%s\n%s' "$propias" "$IMAGENES" | awk 'NF && !vista[$0]++')
  # Se pide webp, como los navegadores: sin eso se guardaría otro formato.
  for url in ${lista[@]+"${lista[@]}"}; do
    if [ "$SECONDS" -ge "$FIN" ]; then break; fi
    tipo="$(pide 8 "$url" -o /dev/null -H 'Accept: image/webp' -w '%{http_code} %{content_type}')"
    if [ "$tipo" = "200 image/webp" ]; then hechas=$((hechas + 1)); fi
  done
  echo "Imágenes principales hechas de antemano: $hechas de ${#lista[@]}"
}
calienta_imagenes || true
exit 0
