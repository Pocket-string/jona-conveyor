#!/usr/bin/env bash
# session-start.sh — Gate checks al iniciar sesion de trabajo
# Uso: bash .claude/skills/session-lifecycle/scripts/session-start.sh

set -u

# Colores
R='\033[0;31m'; G='\033[0;32m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'

PROJECT_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$PROJECT_ROOT" || exit 1

echo -e "${B}=== SESSION START · Gate Checks ===${N}"
echo "Proyecto: $PROJECT_ROOT"
echo ""

# --- Gate 1: Estado del repositorio -----------------------------------------
echo -e "${B}[Gate 1] Estado del repositorio${N}"
BRANCH="$(git branch --show-current 2>/dev/null)"
DIRTY="$(git status --porcelain 2>/dev/null)"

if [ -z "$BRANCH" ]; then
  echo -e "  ${R}FAIL${N}: no estas en un repo git"
  GATE1="FAIL"
else
  echo "  Rama actual: $BRANCH"
  if [ -z "$DIRTY" ]; then
    echo -e "  ${G}OK${N}: working tree limpio"
    GATE1="OK"
  else
    echo -e "  ${Y}WARN${N}: hay cambios sin commitear:"
    git status --short | sed 's/^/    /'
    GATE1="WARN"
  fi
  echo "  Ultimos 5 commits:"
  git log --oneline -5 | sed 's/^/    /'
fi
echo ""

# --- Gate 2: Estado del build -----------------------------------------------
echo -e "${B}[Gate 2] TypeScript compila${N}"
if command -v pnpm >/dev/null 2>&1; then
  if pnpm exec tsc --noEmit > /tmp/ssl-tsc.log 2>&1; then
    echo -e "  ${G}OK${N}: tsc --noEmit sin errores"
    GATE2="OK"
  else
    ERR_COUNT="$(grep -c 'error TS' /tmp/ssl-tsc.log 2>/dev/null)"
    ERR_COUNT="${ERR_COUNT:-0}"
    echo -e "  ${Y}WARN${N}: $ERR_COUNT errores TypeScript preexistentes"
    echo "  (Ver log completo: /tmp/ssl-tsc.log)"
    echo "  Documenta estos errores ANTES de trabajar — no los confundas con propios"
    GATE2="WARN:$ERR_COUNT"
  fi
else
  echo -e "  ${R}SKIP${N}: pnpm no disponible"
  GATE2="SKIP"
fi
echo ""

# --- Gate 3: Contexto del proyecto ------------------------------------------
echo -e "${B}[Gate 3] Contexto del proyecto${N}"
CTX_FILES=()
[ -f "CLAUDE.md" ] && CTX_FILES+=("CLAUDE.md")
[ -f ".claude/memory/MEMORY.md" ] && CTX_FILES+=(".claude/memory/MEMORY.md")
[ -f "BUSINESS_LOGIC.md" ] && CTX_FILES+=("BUSINESS_LOGIC.md")
[ -f "PRP.md" ] && CTX_FILES+=("PRP.md")

if [ ${#CTX_FILES[@]} -eq 0 ]; then
  echo -e "  ${Y}WARN${N}: no hay archivos de contexto (CLAUDE.md, MEMORY.md, etc)"
  GATE3="WARN"
else
  echo -e "  ${G}OK${N}: archivos de contexto disponibles"
  for f in "${CTX_FILES[@]}"; do
    LINES="$(wc -l < "$f" 2>/dev/null | tr -d ' ')"
    echo "    - $f ($LINES lineas)"
  done
  GATE3="OK"
fi
echo ""

# --- Gate 4: Dev server ------------------------------------------------------
echo -e "${B}[Gate 4] Dev server${N}"
DEV_PORT=""
for port in 3000 3001 3002 3003 3004 3005 3006; do
  if curl -s -o /dev/null -w "%{http_code}" "http://localhost:$port" --max-time 1 2>/dev/null | grep -qE '^[2-3]'; then
    DEV_PORT="$port"
    break
  fi
done

if [ -n "$DEV_PORT" ]; then
  echo -e "  ${G}OK${N}: dev server corriendo en puerto $DEV_PORT"
  GATE4="OK:$DEV_PORT"
else
  echo -e "  ${Y}INFO${N}: dev server no corriendo"
  echo "  Ejecuta: pnpm run dev"
  GATE4="OFF"
fi
echo ""

# --- Resumen -----------------------------------------------------------------
echo -e "${B}=== Resumen ===${N}"
echo "  Rama:       ${BRANCH:-N/A}"
echo "  Git:        $GATE1"
echo "  TypeScript: $GATE2"
echo "  Contexto:   $GATE3"
echo "  Dev server: $GATE4"
echo ""

if [[ "$GATE1" == "FAIL" || "$GATE2" == "SKIP" ]]; then
  echo -e "${R}Session start con bloqueos — revisar antes de trabajar.${N}"
  exit 1
fi

if [[ "$GATE1" == "WARN" || "$GATE2" == WARN* ]]; then
  echo -e "${Y}Session start con advertencias — proceder con cuidado.${N}"
  exit 0
fi

echo -e "${G}Session iniciada correctamente.${N}"
exit 0
