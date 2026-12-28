#!/bin/sh
# A ferramenta testa-se a si própria. Uso: sh tests/own.sh [all]
set -e
out=${OUT:-$(mktemp -d)/site}
node making/site.mjs "$out"
node tests.mjs new tests/own.json "$out" --no-github
cp tests/export.mjs "$out/web-tests/"
node "$out/web-tests/run.mjs" "$@"
node "$out/web-tests/export.mjs" "$out"
