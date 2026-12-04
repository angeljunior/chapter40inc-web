#!/usr/bin/env bash
# Gera as fontes WOFF2 do site em public/fonts/ a partir das fontes do projeto do jogo.
#
# - Subset latino (Latin-1 com os acentos do português e a pontuação tipográfica).
# - As fontes variáveis viram estáticas, só nos pesos que o site usa.
# - Copia as licenças OFL das cinco famílias para public/fonts/licenses/.
#
# Uso: bash scripts/build-fonts.sh
# Origem: FONTS_SRC (padrão /mnt/d/Chapter40Inc/assets/fonts), com primary/ e licenses/.
# Requer fonttools (pyftsubset) e o módulo brotli do Python; se o brotli faltar, ele é
# instalado com pip --target numa pasta de cache, sem mexer no Python do sistema.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${FONTS_SRC:-/mnt/d/Chapter40Inc/assets/fonts}"
OUT="$ROOT/public/fonts"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

PYTHON="${PYTHON:-python3}"
PYLIB="${XDG_CACHE_HOME:-$HOME/.cache}/chapter40inc-web/pylib"
export PYTHONPATH="$PYLIB${PYTHONPATH:+:$PYTHONPATH}"

if ! "$PYTHON" -c 'import fontTools' 2>/dev/null; then
  echo "fonttools não encontrado: instale com 'pip install --user fonttools'" >&2
  exit 1
fi
if ! "$PYTHON" -c 'import brotli' 2>/dev/null; then
  echo "Instalando brotli em $PYLIB (necessário para WOFF2)"
  "$PYTHON" -m pip install --quiet --target "$PYLIB" brotli
fi

# Latin-1 (inclui ç ã õ á é í ó ú â ê ô à ü © ·), aspas e travessões, reticências, euro e ™
UNICODES="U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2039-203A,U+20AC,U+2122,U+2212"
# kern e ligaduras padrão, mais algarismos tabulares e alinhados (datas e metadados)
FEATURES="kern,liga,clig,calt,ccmp,locl,mark,mkmk,tnum,lnum,pnum"

mkdir -p "$OUT/licenses"

# Fixa os eixos de uma fonte variável: instance <origem> <destino.ttf> <eixo=valor>...
instance() {
  local src="$1" dest="$2"
  shift 2
  "$PYTHON" -m fontTools.varLib.instancer --quiet --static -o "$dest" "$src" "$@"
}

# Gera o WOFF2 com subset: woff2 <origem.ttf> <nome-de-saída>
woff2() {
  "$PYTHON" -m fontTools.subset "$1" \
    --unicodes="$UNICODES" \
    --layout-features="$FEATURES" \
    --flavor=woff2 \
    --output-file="$OUT/$2.woff2"
  echo "  $2.woff2 ($(du -k "$OUT/$2.woff2" | cut -f1) KB)"
}

echo "Gerando WOFF2 em $OUT"
P="$SRC/primary"

woff2 "$P/BarlowCondensed-Medium.ttf" barlow-condensed-500
woff2 "$P/BarlowCondensed-SemiBold.ttf" barlow-condensed-600

instance "$P/IBMPlexSans[wdth,wght].ttf" "$TMP/plex-sans-400.ttf" wght=400 wdth=100
instance "$P/IBMPlexSans[wdth,wght].ttf" "$TMP/plex-sans-500.ttf" wght=500 wdth=100
woff2 "$TMP/plex-sans-400.ttf" ibm-plex-sans-400
woff2 "$TMP/plex-sans-500.ttf" ibm-plex-sans-500

woff2 "$P/IBMPlexMono-Medium.ttf" ibm-plex-mono-500

instance "$P/PlayfairDisplay[wght].ttf" "$TMP/playfair-700.ttf" wght=700
woff2 "$TMP/playfair-700.ttf" playfair-display-700

# Tamanho óptico fixo em 18, o corpo do texto corrido do site
instance "$P/Newsreader[opsz,wght].ttf" "$TMP/newsreader-400.ttf" wght=400 opsz=18
instance "$P/Newsreader-Italic[opsz,wght].ttf" "$TMP/newsreader-italic-400.ttf" wght=400 opsz=18
woff2 "$TMP/newsreader-400.ttf" newsreader-400
woff2 "$TMP/newsreader-italic-400.ttf" newsreader-italic-400

echo "Copiando licenças"
install -m 0644 "$SRC/licenses/barlowcondensed-OFL.txt" "$OUT/licenses/barlow-condensed-OFL.txt"
install -m 0644 "$SRC/licenses/ibmplexsans-OFL.txt" "$OUT/licenses/ibm-plex-sans-OFL.txt"
install -m 0644 "$SRC/licenses/ibmplexmono-OFL.txt" "$OUT/licenses/ibm-plex-mono-OFL.txt"
install -m 0644 "$SRC/licenses/playfairdisplay-OFL.txt" "$OUT/licenses/playfair-display-OFL.txt"
install -m 0644 "$SRC/licenses/newsreader-OFL.txt" "$OUT/licenses/newsreader-OFL.txt"

# Confere se cada WOFF2 desenha os acentos do português e a pontuação usada nos textos
echo "Conferindo acentos"
"$PYTHON" - "$OUT" <<'PY'
import pathlib, sys
from fontTools.ttLib import TTFont

required = "çãõáéíóúâêôàÇÃÕÁÉÍÓÚÂÊÔÀ©—·’"
missing_any = False
for path in sorted(pathlib.Path(sys.argv[1]).glob("*.woff2")):
    cmap = TTFont(path).getBestCmap()
    missing = [ch for ch in required if ord(ch) not in cmap]
    if missing:
        missing_any = True
        print(f"  {path.name}: faltam {''.join(missing)}")
    else:
        print(f"  {path.name}: ok")
sys.exit(1 if missing_any else 0)
PY
