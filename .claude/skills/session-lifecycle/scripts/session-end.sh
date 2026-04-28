#!/usr/bin/env bash
# session-end.sh — Gate checks al cerrar sesion de trabajo
# Uso: bash .claude/skills/session-lifecycle/scripts/session-end.sh [--skip-build] [--routes "ruta1,ruta2"]

set -u

R='\033[0;31m'; G='\033[0;32m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'

PROJECT_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$PROJECT_ROOT" || exit 1

SKIP_BUILD=0
ROUTES="/,/login,/dashboard"
while [ $# -gt 0 ]; do
  case "$1" in
    --skip-build) SKIP_BUILD=1; shift ;;
    --routes) ROUTES="$2"; shift 2 ;;
    *) shift ;;
  esac
done

echo -e "${B}=== SESSION END · Gate Checks ===${N}"
echo "Proyecto: $PROJECT_ROOT"
echo ""

BLOCKING=0

# --- Gate 1: TypeScript sin errores -----------------------------------------
echo -e "${B}[Gate 1] TypeScript${N}"
if pnpm exec tsc --noEmit > /tmp/ssl-tsc-end.log 2>&1; then
  echo -e "  ${G}OK${N}: tsc --noEmit = 0 errores"
  GATE1="OK"
else
  ERR_COUNT="$(grep -c 'error TS' /tmp/ssl-tsc-end.log 2>/dev/null)"
  ERR_COUNT="${ERR_COUNT:-0}"
  echo -e "  ${R}FAIL${N}: $ERR_COUNT errores TypeScript"
  echo "  Ver: /tmp/ssl-tsc-end.log"
  echo "  NO cerrar sesion con errores TS — la proxima sesion hereda deuda"
  GATE1="FAIL:$ERR_COUNT"
  BLOCKING=1
fi
echo ""

# --- Gate 2: Build de produccion --------------------------------------------
echo -e "${B}[Gate 2] Build de produccion${N}"
if [ $SKIP_BUILD -eq 1 ]; then
  echo -e "  ${Y}SKIP${N}: --skip-build especificado"
  GATE2="SKIP"
else
  if pnpm run build > /tmp/ssl-build.log 2>&1; then
    echo -e "  ${G}OK${N}: pnpm run build exitoso"
    GATE2="OK"
  else
    echo -e "  ${R}FAIL${N}: build de produccion rompe"
    echo "  Ver: /tmp/ssl-build.log"
    tail -20 /tmp/ssl-build.log | sed 's/^/    /'
    GATE2="FAIL"
    BLOCKING=1
  fi
fi
echo ""

# --- Gate 3: Regression check (rutas criticas) -------------------------------
echo -e "${B}[Gate 3] Regression check${N}"
DEV_PORT=""
for port in 3000 3001 3002 3003 3004 3005 3006; do
  if curl -s -o /dev/null -w "%{http_code}" "http://localhost:$port" --max-time 1 2>/dev/null | grep -qE '^[2-3]'; then
    DEV_PORT="$port"
    break
  fi
done

if [ -z "$DEV_PORT" ]; then
  echo -e "  ${Y}SKIP${N}: dev server no corriendo — no se puede verificar"
  GATE3="SKIP"
else
  BASE="http://localhost:$DEV_PORT"
  FAILED_ROUTES=()
  IFS=',' read -ra ROUTE_ARR <<< "$ROUTES"
  for route in "${ROUTE_ARR[@]}"; do
    CODE="$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$BASE$route" 2>/dev/null)"
    if [[ "$CODE" =~ ^[2-3] ]]; then
      echo -e "    ${G}OK${N}  $route ($CODE)"
    else
      echo -e "    ${R}FAIL${N} $route ($CODE)"
      FAILED_ROUTES+=("$route")
    fi
  done
  if [ ${#FAILED_ROUTES[@]} -eq 0 ]; then
    echo -e "  ${G}OK${N}: todas las rutas responden"
    GATE3="OK"
  else
    echo -e "  ${R}FAIL${N}: ${#FAILED_ROUTES[@]} rutas rotas"
    GATE3="FAIL:${#FAILED_ROUTES[@]}"
    BLOCKING=1
  fi
fi
echo ""

# --- Gate 4: Git status ------------------------------------------------------
echo -e "${B}[Gate 4] Git status${N}"
DIRTY="$(git status --porcelain 2>/dev/null)"
if [ -z "$DIRTY" ]; then
  echo -e "  ${G}OK${N}: working tree limpio, nada sin commitear"
  GATE4="OK"
else
  UNCOMMITTED_COUNT="$(echo "$DIRTY" | wc -l | tr -d ' ')"
  echo -e "  ${Y}WARN${N}: $UNCOMMITTED_COUNT archivos con cambios sin commitear:"
  git status --short | head -20 | sed 's/^/    /'
  [ "$UNCOMMITTED_COUNT" -gt 20 ] && echo "    ... y $((UNCOMMITTED_COUNT - 20)) mas"
  echo "  Pregunta al usuario si quiere commitear antes de cerrar"
  GATE4="WARN:$UNCOMMITTED_COUNT"
fi
echo ""

# --- Gate 5: Aprendizajes ----------------------------------------------------
echo -e "${B}[Gate 5] Documentacion de aprendizajes${N}"
if [ -f "CLAUDE.md" ]; then
  # Heuristica: ver si CLAUDE.md fue modificado en los ultimos commits
  LAST_CLAUDE_CHANGE="$(git log -1 --format=%cr -- CLAUDE.md 2>/dev/null)"
  if [ -n "$LAST_CLAUDE_CHANGE" ]; then
    echo "  CLAUDE.md modificado por ultima vez: $LAST_CLAUDE_CHANGE"
  fi
fi
if [ -d ".claude/memory" ]; then
  MEM_COUNT="$(find .claude/memory -type f -name "*.md" | wc -l | tr -d ' ')"
  echo "  Memorias en .claude/memory/: $MEM_COUNT archivos"
fi
echo "  (Recuerda documentar aprendizajes nuevos si aplica)"
GATE5="INFO"
echo ""

# --- Resumen -----------------------------------------------------------------
echo -e "${B}=== Resumen de cierre ===${N}"
echo "  TypeScript:  $GATE1"
echo "  Build:       $GATE2"
echo "  Regresion:   $GATE3"
echo "  Git:         $GATE4"
echo "  Memoria:     $GATE5"
echo ""

COMMITS_SESSION="$(git log --since="8 hours ago" --oneline 2>/dev/null | wc -l | tr -d ' ')"
echo "  Commits en las ultimas 8h: $COMMITS_SESSION"
echo ""

if [ $BLOCKING -eq 1 ]; then
  echo -e "${R}Session end BLOQUEADO — arreglar los FAIL antes de cerrar.${N}"
  exit 1
fi

if [[ "$GATE4" == WARN* ]]; then
  echo -e "${Y}Session end con advertencias — hay cambios sin commitear.${N}"
  exit 0
fi

echo -e "${G}Session cerrada correctamente.${N}"
exit 0
