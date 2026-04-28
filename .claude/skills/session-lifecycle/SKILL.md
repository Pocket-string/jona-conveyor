---
name: session-lifecycle
description: Disciplina de sesion con gate checks al inicio y cierre. Carga contexto, verifica estado del proyecto, y al cerrar valida que el build pase y no haya regresiones. Activar al inicio de cada sesion de trabajo o cuando el usuario dice cerrar sesion, verificar estado, o commit final.
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
---

# Session Lifecycle — Disciplina de Sesion

## Cuando Activar

- **Inicio de sesion**: Automaticamente al comenzar a trabajar
- **Cierre de sesion**: "Ya termine" / "Commit final" / "Push" / "Cerrar sesion"
- **Checkpoint**: "Verificar estado" / "Como vamos?" / "Status check"

## Fase 1: Inicializacion (Session Start)

**Comando unico que ejecuta los 4 gates:**

```bash
bash .claude/skills/session-lifecycle/scripts/session-start.sh
```

El script recorre:

### Gate 1: Estado del Repositorio
- `git branch --show-current`, `git status --porcelain`, ultimos 5 commits
- Reporta OK / WARN (working tree sucio) / FAIL (no es repo git)

### Gate 2: Estado del Build
- `pnpm exec tsc --noEmit` contando errores TS preexistentes
- Log completo en `/tmp/ssl-tsc.log` para documentar deuda heredada

### Gate 3: Contexto del Proyecto
Detecta y reporta (si existen):
- `CLAUDE.md` — reglas y aprendizajes activos
- `.claude/memory/MEMORY.md` — memoria del proyecto
- `BUSINESS_LOGIC.md` — que hace el producto
- `PRP.md` — requirements vigentes

Leerlos es responsabilidad de Claude despues del gate check.

### Gate 4: Dev Server
- Prueba puertos 3000-3006 con `curl`
- Reporta puerto activo, o indica `pnpm run dev` si esta OFF

### Output de Inicializacion

Reportar al usuario:

```
Session Iniciada:
- Rama: [branch]
- Build: OK / X errores pre-existentes
- Dev server: Puerto [3000-3006]
- Contexto: [nombre del proyecto]
- Pendiente: [resumen de lo que falta hacer]
```

---

## Fase 2: Trabajo (During Session)

### Reglas Activas

- **Commits atomicos**: Una idea = un commit (Conventional Commits)
- **TypeScript errors = bloqueantes**: No acumular errores
- **Tests despues de cada feature**: Verificar que funciona antes de avanzar
- **Screenshots como evidencia**: Capturar estado visual de cambios UI

### Checkpoints (Cada 3-5 cambios significativos)

```bash
# Verificacion rapida: tsc + dirty count
bash .claude/skills/session-lifecycle/scripts/checkpoint.sh

# Con screenshot visual si se modifico UI
bash .claude/skills/session-lifecycle/scripts/checkpoint.sh --route /dashboard
```

El script:
- Corre `pnpm exec tsc --noEmit` y reporta errores
- Cuenta archivos modificados sin commitear
- Si `--route` esta dado y hay dev server, captura screenshot con Playwright

---

## Fase 3: Cierre (Session End)

**Comando unico que ejecuta los 5 gates:**

```bash
bash .claude/skills/session-lifecycle/scripts/session-end.sh
```

**Flags opcionales:**

```bash
# Saltar build de produccion (solo si estas seguro — NO recomendado)
bash .claude/skills/session-lifecycle/scripts/session-end.sh --skip-build

# Regression check con rutas custom del proyecto
bash .claude/skills/session-lifecycle/scripts/session-end.sh --routes "/,/login,/dashboard,/billing"
```

El script recorre:

### Gate 1: TypeScript
- `pnpm exec tsc --noEmit` debe devolver 0 errores
- FAIL bloquea el cierre

### Gate 2: Build de Produccion
- `pnpm run build` debe completar sin errores
- FAIL bloquea el cierre (log en `/tmp/ssl-build.log`)

### Gate 3: Regression Check
- Auto-detecta dev server en puertos 3000-3006
- Hace smoke test con `curl` contra cada ruta en `--routes`
- FAIL si cualquier ruta devuelve 4xx/5xx

### Gate 4: Git Status
- Reporta archivos sin commitear
- WARN (no bloqueante) — Claude debe preguntar al usuario si quiere commitear

### Gate 5: Aprendizajes
- Reporta ultima modificacion de CLAUDE.md
- Cuenta archivos en `.claude/memory/`
- Recordatorio para documentar nuevos aprendizajes:
  - Bug descubierto y arreglado → Aprendizaje en CLAUDE.md
  - Decision arquitectonica → PRP o CLAUDE.md
  - Correccion del usuario → `.claude/memory/feedback/`

### Output de Cierre

```
Session Cerrada:
- Commits realizados: X
- Build: OK
- Regresiones: Ninguna detectada / [lista]
- Aprendizajes documentados: [si/no]
- Pendiente para proxima sesion: [resumen]
```

---

## Resumen Visual

```
SESSION START
  ├── Git status limpio?
  ├── Build compila?
  ├── Contexto cargado?
  └── Dev server corriendo?
       ↓
WORK (commits atomicos + checkpoints)
       ↓
SESSION END
  ├── tsc --noEmit = 0 errors?
  ├── pnpm run build = OK?
  ├── Regression check = OK?
  ├── Git status limpio?
  └── Aprendizajes documentados?
```

## Anti-Patrones

- **Empezar a codear sin verificar el build** — Puede heredar errores de la sesion anterior
- **Commitear sin typecheck** — Los errores se acumulan y son mas dificiles de arreglar despues
- **Cerrar sesion con build roto** — La proxima sesion empieza con deuda tecnica
- **No documentar aprendizajes** — El mismo error va a ocurrir de nuevo
- **Push sin regression check** — Romper produccion por no verificar 2 minutos
