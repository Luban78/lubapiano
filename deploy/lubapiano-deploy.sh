#!/usr/bin/env bash
# Bezpečné ruční nasazení schválené verze LubaPiano na LubaServer.
set -euo pipefail

ZDROJ="/home/luban78/luba-server/lubapiano-src"
WEB="/home/luban78/luba-server/lubapiano-web"
VERZE="$WEB/releases"
AKTUALNI="$WEB/current"
URL="http://127.0.0.1:9086/"

chyba() {
  printf 'LubaPiano: %s\n' "$*" >&2
  exit 1
}

[[ -d "$ZDROJ/.git" && -d "$VERZE" && -L "$AKTUALNI" ]] || chyba "Chybí existující izolované nasazení LubaPiano; žádné soubory jsem nezměnil."
[[ "$(git -C "$ZDROJ" branch --show-current)" == "main" ]] || chyba "Zdroj není na větvi main."
[[ -z "$(git -C "$ZDROJ" status --porcelain)" ]] || chyba "Na serveru jsou lokální úpravy; nejdřív je bezpečně vyřeš."
[[ "$(docker inspect --format '{{.State.Running}}' lubapiano-https 2>/dev/null)" == "true" ]] || chyba "Kontejner lubapiano-https neběží."

printf 'Stahuji schválený GitHub main…\n'
git -C "$ZDROJ" pull --quiet --ff-only origin main

if command -v node >/dev/null 2>&1; then
  printf 'Kontroluji JavaScript a automatické testy…\n'
  if VYSLEDKY="$(cd "$ZDROJ" && node --check dist/app.js && node --test --test-reporter=tap tests/*.test.mjs 2>&1)"; then
    POCET="$(printf '%s\n' "$VYSLEDKY" | sed -n 's/^# pass //p' | tail -n 1)"
    printf 'Testy: %s PASS / 0 FAIL\n' "${POCET:-OK}"
  else
    # Vypsat skutečné chyby testů bez ohledu na jejich pořadí.
    if printf '%s\n' "$VYSLEDKY" | grep -q '^not ok'; then
      printf '%s\n' "$VYSLEDKY" | awk '/^not ok / {chyba=1} chyba {print} chyba && /^  \.\.\.$/ {chyba=0}' >&2
      printf '%s\n' "$VYSLEDKY" | tail -n 10 >&2
    else
      printf '%s\n' "$VYSLEDKY" | tail -n 60 >&2
    fi
    chyba "Testy selhaly; aktuální nasazená verze zůstává beze změny."
  fi
fi

SHA="$(git -C "$ZDROJ" rev-parse HEAD)"
NOVA="$VERZE/$SHA"
for soubor in index.html app.js style.css sw.js manifest.webmanifest icons/lubapiano-192.png icons/lubapiano-512.png; do
  [[ -s "$ZDROJ/dist/$soubor" ]] || chyba "Chybí soubor dist/$soubor; aktuální web zůstává beze změny."
done
CISLO_VERZE="$(sed -nE 's/.*class="brand-version">([0-9]+([.][0-9]+){3})<.*/\1/p' "$ZDROJ/dist/index.html" | head -n 1)"
[[ -n "$CISLO_VERZE" ]] || chyba "V HTML chybí číslo verze; aktuální nasazení zůstává beze změny."

if [[ ! -d "$NOVA" ]]; then
  DOCASNA="$(mktemp -d "$VERZE/.priprava-$SHA.XXXXXX")"
  cp -a "$ZDROJ/dist/." "$DOCASNA/"
  mv "$DOCASNA" "$NOVA"
fi

PUVODNI="$(readlink "$AKTUALNI")"
ODKAZ="$WEB/.dalsi-$SHA-$$"
ln -s "releases/$SHA" "$ODKAZ"
mv -Tf "$ODKAZ" "$AKTUALNI"

if ! cmp -s "$NOVA/index.html" <(curl --fail --silent --show-error "$URL"); then
  NAVRAT="$WEB/.navrat-$SHA-$$"
  ln -s "$PUVODNI" "$NAVRAT"
  mv -Tf "$NAVRAT" "$AKTUALNI"
  chyba "Web neposkytuje novou verzi; obnovil jsem předchozí verzi $PUVODNI."
fi

printf 'Hotovo: LubaPiano běží z commitu %.7s\n' "$SHA"
printf 'Otevři https://piano.lubanote.com a potvrď případnou aktualizaci PWA.\n'
printf 'Verze: %s\n' "$CISLO_VERZE"
