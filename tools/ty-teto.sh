#!/bin/sh
# Barra se o ty tiver mais avisos que o teto de tools/.ty-teto. Quando os avisos caírem, baixar o número.
cd "$(git rev-parse --show-toplevel)" || exit 1
command -v ty >/dev/null || { echo "ty: não instalado (uv tool install ty); tipos não conferidos"; exit 0; }
teto=$(cat tools/.ty-teto)
saida=$(ty check --output-format concise . 2>&1)
[ $? -gt 1 ] && { echo "$saida"; echo "ty: não rodou"; exit 1; }
n=$(printf '%s\n' "$saida" | grep -cE '(error|warning)\[')
if [ "$n" -gt "$teto" ]; then
    echo "ty: $n avisos, teto $teto. Ver: ty check . (nos arquivos que você mudou: ty check ARQUIVO)"
    exit 1
fi
[ "$n" -lt "$teto" ] && echo "ty: $n avisos, abaixo do teto $teto; baixe o número em tools/.ty-teto"
exit 0
