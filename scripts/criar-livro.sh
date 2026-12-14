#!/usr/bin/env bash
# Cria um novo registro de livro em src/content/books/ já com o próximo número
# da sequência em 4 dígitos (ex.: 0001.meditacoes.md).
#
# Uso:
#   npm run criar:livro -- "Meditações"
#   npm run criar:livro
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
dir="src/content/books"
mkdir -p "$dir"
title="${1:-}"

last_file="$(ls -1 "$dir"/[0-9]*.md 2>/dev/null | sort | tail -n 1 || true)"
if [[ -n "$last_file" ]]; then
  last_name="$(basename "$last_file")"
  prefix="${last_name:0:4}"
  next=$(printf "%04d" $((10#$prefix + 1)))
else
  next="0001"
fi

if [[ -n "$title" ]]; then
  slug="$(echo "$title" \
    | iconv -t ascii//TRANSLIT 2>/dev/null \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
  [[ -z "$slug" ]] && { echo "Não foi possível gerar um nome de arquivo a partir de \"$title\"." >&2; exit 1; }
  title="$(echo "${title:0:1}" | tr '[:lower:]' '[:upper:]')${title:1}"
else
  slug="livro-exemplo"
  title="Título do livro"
fi

file="$dir/$next.$slug.md"

if [[ -e "$file" ]]; then
  echo "O arquivo $file já existe. Apague-o, escolha outro nome ou ajuste a numeração." >&2
  exit 1
fi

today="$(date +%F)"

cat > "$file" <<EOF
---
title: "$title"
author: "Autor do livro"
status: lendo
startedAt: $today
# currentPage: 0
# totalPages: 200
# cover: "https://..."
---

O que achei, o que mais me marcou, trechos e opiniões soltas sobre a leitura.
EOF

echo "Criado: $file"
if [[ "$slug" == "livro-exemplo" ]]; then
  echo "Troque \"livro-exemplo\" pelo nome real do livro (mantenha o \"$next.\" na frente) e edite o conteúdo."
fi
