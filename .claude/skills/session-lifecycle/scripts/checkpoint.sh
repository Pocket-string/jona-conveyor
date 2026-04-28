#!/usr/bin/env bash
# checkpoint.sh — Verificacion rapida durante la sesion (cada 3-5 cambios)
# Uso: bash .claude/skills/session-lifecycle/scripts/checkpoint.sh [--route /ruta]

set -u

R='\033[0;31m'; G='\033[0;32m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'

PROJECT_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$PROJECT_ROOT" || exit 1

ROUTE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --route) ROUTE="$2"; shift 2 ;;
    *) shift ;;
  esac
done

echo -e "${B}=== CHECKPOINT ===${N}"

# TypeScript rapido
if pnpm exec tsc --noEmit > /tmp/ssl-check.log 2>&1; then
  echo -e "  ${G}OK${N} TypeScript"
  STATUS=0
else
  ERR="$(grep -c 'error TS' /tmp/ssl-check.log 2>/dev/null)"
  ERR="${ERR:-0}"
  echo -e "  ${R}FAIL${N} TypeScript ($ERR errores) — ver /tmp/ssl-check.log"
  STATUS=1
fi

# Cambios no commiteados
DIRTY_COUNT="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
echo "  Cambios sin commitear: $DIRTY_COUNT archivos"

# Screenshot opcional si se paso --route
if [ -n "$ROUTE" ]; then
  DEV_PORT=""
  for port in 3000 3001 3002 3003; do
    if curl -s -o /dev/null --max-time 1 "http://localhost:$port" 2>/dev/null; then
      DEV_PORT="$port"; break
    fi
  done
  if [ -n "$DEV_PORT" ]; then
    OUT="checkpoint-$(date +%s).png"
    if command -v npx >/dev/null 2>&1; then
      npx -y playwright screenshot "http://localhost:$DEV_PORT$ROUTE" "$OUT" 2>/dev/null \
        && echo -e "  ${G}OK${N} Screenshot: $OUT" \
        || echo -e "  ${Y}WARN${N} Screenshot fallo"
    fi
  fi
fi

exit $STATUS
