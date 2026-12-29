#!/usr/bin/env bash
# Publica la versión que ya está en esta carpeta sin tumbar la que está en línea.
#
# Antes se borraba .next y luego se compilaba: durante minutos el sitio seguía
# encendido sin sus archivos y varias páginas daban 404 (2026-12-29). Ahora hay
# dos carpetas que se turnan, .next-a y .next-b:
#   1. se compila en la que no está en uso;
#   2. se enciende en un puerto interno y se le piden páginas;
#   3. solo si contesta bien, .next-activa apunta a ella y se recarga PM2;
#   4. si ya en línea falla, se regresa a la anterior.
# next.config.ts lee .next-activa al arrancar.
set -euo pipefail
cd "$(dirname "$0")/.."

PUERTO="${PUERTO:-3050}"
PUERTO_PRUEBA="${PUERTO_PRUEBA:-3059}"
APUNTADOR=".next-activa"
# Páginas que salen de los archivos del repositorio: no dependen del CMS.
PAGINAS=(
  "/"
  "/contacto"
  "/servicios/monitoreo-condicion"
  "/servicios/monitoreo-condicion/termografia-infrarroja"
  "/servicios/monitoreo-continuo/camaras-termicas"
)

ANTERIOR=".next"
if [ -f "$APUNTADOR" ]; then ANTERIOR="$(tr -d '[:space:]' < "$APUNTADOR")"; fi
NUEVA=".next-a"
if [ "$ANTERIOR" = ".next-a" ]; then NUEVA=".next-b"; fi

PRUEBA_PID=""
REGISTRO="$(mktemp)"
termina_prueba() {
  if [ -n "$PRUEBA_PID" ]; then
    kill "$PRUEBA_PID" 2>/dev/null || true
    wait "$PRUEBA_PID" 2>/dev/null || true
    PRUEBA_PID=""
  fi
}
trap 'termina_prueba; rm -f "$REGISTRO"' EXIT

codigo() { curl -s -o /dev/null -m 15 -w '%{http_code}' "$1" || true; }

# revisa <base> <version>: espera a que conteste esa versión y le pide todo.
revisa() {
  local base="$1" version="$2" html="" i ruta c archivo mal=0
  for i in $(seq 1 30); do
    html="$(curl -s -m 10 "$base/" || true)"
    if grep -qF "$version" <<< "$html"; then break; fi
    html=""
    sleep 1
  done
  if [ -z "$html" ]; then echo "  la versión $version no contesta en $base"; return 1; fi

  for ruta in "${PAGINAS[@]}"; do
    c="$(codigo "$base$ruta")"
    echo "  $c $ruta"
    if [ "$c" != "200" ]; then mal=1; fi
  done

  # Una página puede dar 200 y verse rota si faltan sus estilos.
  archivo="$(grep -oE '/_next/static/[^"\\ ]+\.css' <<< "$html" | head -n 1 || true)"
  c="$(codigo "$base$archivo")"
  echo "  $c estilos"
  if [ -z "$archivo" ] || [ "$c" != "200" ]; then mal=1; fi
  return "$mal"
}

apunta() { printf '%s\n' "$1" > "$APUNTADOR.tmp" && mv -f "$APUNTADOR.tmp" "$APUNTADOR"; }

echo "En línea: $ANTERIOR. Se compila en: $NUEVA"
rm -rf "$NUEVA"
# tsconfig.json revisa los tipos de .next: los de una versión vieja harían
# fallar la compilación al quitar una página. El sitio encendido no los usa.
rm -rf .next/types
SITIO_COMPILACION="$NUEVA" npm run build
# Next anota la carpeta nueva en tsconfig.json y eso estorba al siguiente git pull.
git checkout -- tsconfig.json
VERSION="$(cat "$NUEVA/BUILD_ID")"

echo "Prueba interna de la versión $VERSION"
SITIO_COMPILACION="$NUEVA" node node_modules/next/dist/bin/next start -p "$PUERTO_PRUEBA" -H 127.0.0.1 > "$REGISTRO" 2>&1 &
PRUEBA_PID=$!
if ! revisa "http://127.0.0.1:$PUERTO_PRUEBA" "$VERSION"; then
  tail -n 20 "$REGISTRO"
  echo "ERROR: la versión nueva no pasó la prueba. El sitio sigue con la anterior."
  exit 1
fi
termina_prueba

echo "Cambio a $NUEVA"
apunta "$NUEVA"
if ! pm2 reload ecosystem.config.js --update-env || ! revisa "http://127.0.0.1:$PUERTO" "$VERSION"; then
  echo "ERROR: la versión nueva falló en línea. Se regresa a $ANTERIOR."
  apunta "$ANTERIOR"
  pm2 reload ecosystem.config.js --update-env
  exit 1
fi

# Se guarda la anterior para poder regresar; la carpeta de antes ya no se usa.
if [ "$ANTERIOR" != ".next" ]; then rm -rf .next; fi
echo "Listo: en línea la versión $VERSION"
