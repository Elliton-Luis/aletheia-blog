#!/usr/bin/env bash
# Cria um novo registro de citação em src/content/quotes/ com numeração em 4 dígitos.
#
# Uso:
#   npm run criar:citacao -- "Autor"
#   npm run criar:citacao
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
dir="src/content/quotes"
mkdir -p "$dir"
author_arg="${1:-}"

last_file="$(ls -1 "$dir"/[0-9]*.md 2>/dev/null | sort | tail -n 1 || true)"
if [[ -n "$last_file" ]]; then
  last_name="$(basename "$last_file")"
  prefix="${last_name:0:4}"
  next=$(printf "%04d" $((10#$prefix + 1)))
else
  next="0001"
fi

if [[ -n "$author_arg" ]]; then
  slug="$(echo "$author_arg" \
    | iconv -t ascii//TRANSLIT 2>/dev/null \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
  [[ -z "$slug" ]] && slug="citacao"
  author="$author_arg"
else
  slug="citacao"
  author="Autor"
fi

file="$dir/$next.$slug.md"
if [[ -e "$file" ]]; then
  echo "O arquivo $file já existe. Ajuste a numeração ou o nome." >&2
  exit 1
fi

today="$(date +%F)"

cat > "$file" <<EOF
---
quote: "Escreva aqui a frase ou trecho que te marcou."
author: "$author"
# source: "Livro, vídeo ou texto (opcional)"
date: $today
---

Comentário opcional sobre o porquê de guardar essa frase.
EOF

echo "Criado: $file"
