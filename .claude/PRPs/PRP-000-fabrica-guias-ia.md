# PRP-000: Fabrica de Guias IA con Humano-en-el-Loop

> **Estado**: PENDIENTE
> **Fecha**: 2026-04-22
> **Proyecto**: Guides Fabric

---

## Objetivo

Construir el sistema operativo inicial de una fabrica de guias practicas de implementacion de IA para tareas cotidianas, orientada a vender productos digitales de bajo ticket. El sistema debe permitir crear, revisar, publicar con aprobacion humana, medir y mejorar iterativamente las guias mediante memoria agentica, versionado y aprendizaje progresivo.

## Por Que

| Problema | Solucion |
|----------|----------|
| Coaches, consultores y pequenos creadores quieren aplicar IA a tareas concretas, pero no tienen instrucciones claras, accionables ni listas para usar. | La fabrica genera guias PDF practicas, especificas y vendibles para casos cotidianos como presentaciones, campanas, imagenes, automatismos y plantillas. |
| Crear estos productos manualmente es lento, inconsistente y dificil de escalar. | El sistema combina agentes especializados, plantillas, versionado y QA para acelerar produccion y mejorar calidad con cada iteracion. |
| Lanzar productos sin aprendizaje estructurado quema presupuesto y repite errores. | La app registra campanas, resultados, feedback humano y aprendizajes persistentes para que los agentes propongan mejores versiones sobre evidencia real. |
| La automatizacion completa sin control humano aumenta riesgo de mala calidad, mala atribucion y mal gasto. | El humano aprueba publicacion, pricing, activacion de campanas y cambios de reglas maestras; los agentes proponen y preparan. |

**Valor de negocio**: construir una maquina repetible para lanzar guias IA de USD 5-10, validar demanda con Meta + checkout externo, y encontrar combinaciones ganadoras de producto, promesa y angulo antes de escalar catalogo y presupuesto.

## Que

### Criterios de Exito
- [ ] El sistema permite crear y versionar al menos 3 guias digitales listas para exportar a PDF.
- [ ] El sistema permite publicar una oferta minima por guia con landing simple y link de checkout externo.
- [ ] El sistema registra metricas de campana y ventas suficientes para comparar guias, angulos y creatividades.
- [ ] El sistema incorpora una capa de investigacion que detecta tendencias y casos de uso reales desde YouTube, blogs y Reddit para alimentar el pipeline de nuevos productos y mejoras de campana.
- [ ] El sistema genera recomendaciones accionables basadas en datos persistidos, no solo en inferencia efimera.
- [ ] Ningun contenido se publica ni ningun presupuesto se escala sin aprobacion humana.
- [ ] Los prompts, resultados y aprendizajes quedan trazables para reutilizacion futura.

### Comportamiento Esperado

Happy path:
1. El operador crea una nueva idea de guia.
2. El agente Product Factory propone estructura, copy base, assets sugeridos y version inicial.
3. El sistema puntua calidad con checklist interno.
4. El humano revisa, corrige y aprueba una version publicable.
5. El sistema exporta PDF y genera los metadatos comerciales de la oferta.
6. El operador publica una landing simple y conecta checkout externo.
7. El agente Research Analyst investiga tendencias, casos de uso, pains recurrentes y patrones de compra desde YouTube, blogs y Reddit.
8. El agente Growth Analyst propone hooks, copies, creatividades y recomendaciones de landing page para Meta a partir de senales de mercado y resultados propios.
9. Se cargan metricas de campana y ventas.
10. El agente Librarian consolida aprendizajes y propone siguiente mejor accion.
11. El humano aprueba una nueva iteracion del producto o de la campana.

---

## Contexto

### Referencias
- `.claude/PRPs/prp-base.md` - Template oficial de PRPs y estructura del blueprint.
- `CLAUDE.md` - Golden Path, principios de fabrica, auto-blindaje y arquitectura feature-first.
- `src/features/auth/` - Patron de implementacion a seguir para features del sistema.
- `src/features/dashboard/` - Patron de implementacion a seguir para features del sistema.

### Arquitectura Propuesta (Feature-First)

```
src/
├── app/
│   ├── (auth)/
│   ├── (main)/
│   └── layout.tsx
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── guides/
│   ├── guide-versions/
│   ├── guide-assets/
│   ├── products/
│   ├── landing-pages/
│   ├── campaigns/
│   ├── creatives/
│   ├── research/
│   ├── performance/
│   ├── learning/
│   ├── generation-runs/
│   ├── approvals/
│   ├── agents/
│   └── settings/
│
└── shared/
    ├── components/
    ├── hooks/
    ├── lib/
    ├── types/
    ├── utils/
    └── constants/
```

### Capa de Investigacion

```
Research Engine
├── Source Connectors
│   ├── YouTube Data API
│   ├── Reddit API / ingestion permitida
│   ├── Web/blog crawling permitido + grounding web
│   └── datasets/manual uploads para semillas de investigacion
│
├── Google AI API
│   ├── grounding con busqueda web
│   ├── clasificacion de temas
│   ├── clustering de pains y jobs-to-be-done
│   ├── scoring de oportunidad
│   └── sintesis accionable para producto, ads y landings
│
└── Knowledge Outputs
    ├── trend reports
    ├── content opportunities
    ├── winning hooks hypotheses
    ├── landing page insights
    └── creative briefs para Meta
```

La capa de investigacion debe servir para dos objetivos:
- descubrir nuevas guias y casos de uso reales para trabajadores de oficina, emprendedores y perfiles no tecnicos;
- investigar patrones de venta de productos similares para mejorar creatividades, hooks, estructura de landing y camino al boton de pago.

### Orquestacion Agentica

```
AI SDK v6 Runtime
├── Product Factory Agent
│   ├── investiga microproblema
│   ├── propone guia
│   ├── redacta borrador
│   └── sugiere assets y prompts
│
├── Growth Analyst Agent
│   ├── propone hooks y creatividades
│   ├── analiza CTR / CPC / CPA / CVR
│   └── recomienda pausar, iterar o escalar
│
├── Research Analyst Agent
│   ├── consulta tendencias desde YouTube, blogs y Reddit
│   ├── detecta pains, jobs y microcasos de uso
│   ├── puntua oportunidades por demanda, claridad y vendibilidad
│   └── genera briefs para nuevas guias, creatives y landings
│
└── Librarian Agent
    ├── guarda prompts ganadores
    ├── documenta errores y fixes
    ├── registra feedback humano
    └── consolida patrones reutilizables
```

### Reglas de Control
- El humano define el que y aprueba lo critico.
- Los agentes pueden proponer, comparar, puntuar y preparar.
- Ningun agente puede publicar, escalar presupuesto, cambiar pricing ni modificar reglas maestras sin aprobacion humana explicita.
- Toda mejora debe quedar trazada en memoria persistente y versionada.

### Modelo de Datos

```sql
-- =============================================
-- NUCLEO: WORKSPACES + AUTH
-- =============================================

CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','editor','viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(workspace_id, user_id)
);

-- =============================================
-- GUIAS + VERSIONES + ASSETS
-- =============================================

CREATE TABLE guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  audience TEXT,
  problem TEXT,
  promise TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived')),
  price_usd NUMERIC(10,2),
  current_version_id UUID,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(workspace_id, slug)
);

CREATE TABLE guide_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  version_number INT NOT NULL DEFAULT 1,
  content_json JSONB NOT NULL DEFAULT '{}',
  source_prompt TEXT,
  quality_score INT CHECK (quality_score BETWEEN 0 AND 100),
  review_notes TEXT,
  is_published_snapshot BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guide_id, version_number)
);

CREATE TABLE guide_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  guide_version_id UUID REFERENCES guide_versions(id),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('pdf','cover','visual','mockup','source')),
  asset_url TEXT NOT NULL,
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- COMERCIAL: PRODUCTOS + LANDINGS
-- =============================================

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  offer_name TEXT NOT NULL,
  checkout_provider TEXT NOT NULL CHECK (checkout_provider IN ('hotmart','etsy','manual','other')),
  checkout_url TEXT,
  currency TEXT DEFAULT 'USD',
  price_amount NUMERIC(10,2),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused','archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE landing_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  headline TEXT,
  subheadline TEXT,
  body_json JSONB DEFAULT '{}',
  hero_asset_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(workspace_id, slug)
);

-- =============================================
-- CAMPANAS + CREATIVOS + PERFORMANCE
-- =============================================

CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('meta','etsy','other')),
  name TEXT NOT NULL,
  hypothesis TEXT,
  objective TEXT,
  daily_budget NUMERIC(10,2),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused','completed')),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE creatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  guide_id UUID REFERENCES guides(id),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  angle TEXT,
  hook TEXT,
  copy_text TEXT,
  visual_prompt TEXT,
  visual_asset_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','rejected','active')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE performance_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('meta','hotmart','etsy','manual','csv')),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  snapshot_date DATE NOT NULL,
  impressions INT DEFAULT 0,
  clicks INT DEFAULT 0,
  spend NUMERIC(10,2) DEFAULT 0,
  purchases INT DEFAULT 0,
  revenue NUMERIC(10,2) DEFAULT 0,
  ctr NUMERIC(6,4),
  cpc NUMERIC(10,2),
  cpa NUMERIC(10,2),
  cvr NUMERIC(6,4),
  raw_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- RESEARCH ENGINE
-- =============================================

CREATE TABLE research_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('youtube','reddit','blog','web','manual')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed')),
  executed_by_agent TEXT,
  raw_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE research_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  research_run_id UUID NOT NULL REFERENCES research_runs(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_url TEXT,
  source_title TEXT,
  source_author TEXT,
  published_at TIMESTAMPTZ,
  engagement_score INT,
  extracted_text TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE research_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  research_run_id UUID NOT NULL REFERENCES research_runs(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('use_case','pain_point','hook','creative_pattern','landing_pattern','product_opportunity')),
  title TEXT NOT NULL,
  summary TEXT,
  audience TEXT,
  demand_score INT CHECK (demand_score BETWEEN 0 AND 100),
  competition_score INT CHECK (competition_score BETWEEN 0 AND 100),
  monetization_score INT CHECK (monetization_score BETWEEN 0 AND 100),
  confidence_score INT CHECK (confidence_score BETWEEN 0 AND 100),
  source_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- AGENTES + APRENDIZAJE
-- =============================================

CREATE TABLE generation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  agent_name TEXT NOT NULL,
  model_name TEXT,
  prompt_hash TEXT,
  source_prompt TEXT,
  input_tokens INT,
  output_tokens INT,
  cost_estimate NUMERIC(10,6),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE learning_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source_entity_type TEXT,
  source_entity_id UUID,
  title TEXT NOT NULL,
  insight TEXT,
  recommendation TEXT,
  confidence INT CHECK (confidence BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','validated','rejected','archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- APROBACIONES HUMANAS
-- =============================================

CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('publish_guide','publish_landing','activate_campaign','scale_budget','change_pricing','update_master_prompt')),
  requested_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- RLS (todas las tablas aisladas por workspace)
-- =============================================

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE guide_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE creatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;

-- Helper para multi-tenant RLS
CREATE OR REPLACE FUNCTION get_user_workspace_ids()
RETURNS SETOF UUID AS $$
  SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Trigger reutilizable
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## Blueprint (Assembly Line)

> IMPORTANTE: Solo definir FASES. Las subtareas se generan al entrar a cada fase
> siguiendo el bucle agentico (mapear contexto -> generar subtareas -> ejecutar)

### Fase 1: Fundaciones del Sistema
**Objetivo**: dejar lista la base tecnica del proyecto con autenticacion, workspace, layout inicial, navegacion, tablas nucleo y RLS.
**Validacion**: se puede iniciar sesion, existe un workspace funcional, las tablas base estan migradas y el aislamiento por workspace funciona.
**PRP derivado**: [PRP-001](PRP-001-fundaciones-auth.md)

### Fase 2: Factory de Guias
**Objetivo**: implementar creacion de guias, versionado, score de calidad, historial y exportacion inicial a PDF.
**Validacion**: un editor puede crear una guia, generar una version, revisarla y exportar un PDF valido.
**PRP derivado**: [PRP-002](PRP-002-factory-guias.md)

### Fase 3: Capa Comercial
**Objetivo**: implementar productos, landing pages y enlaces de checkout externo para convertir guias en ofertas publicables.
**Validacion**: una guia aprobada puede asociarse a un producto y a una landing con CTA funcional hacia checkout externo.
**PRP derivado**: [PRP-003](PRP-003-capa-comercial.md)

### Fase 4: Research Engine
**Objetivo**: implementar la capa de investigacion de mercado y tendencias con conectores de fuentes, corridas de investigacion, extraccion de senales y sintesis con Google AI API.
**Validacion**: el sistema puede ejecutar una investigacion, guardar fuentes, consolidar insights y generar una lista priorizada de oportunidades de guia, hooks y patrones de landing/creative.
**PRP derivado**: [PRP-004](PRP-004-research-engine.md)

### Fase 5: Growth y Medicion
**Objetivo**: implementar campanas, creatividades, snapshots de performance, UTMs y comparativas basicas por producto/angulo.
**Validacion**: el sistema puede registrar metricas por campana y mostrar comparativas minimas en dashboard.
**PRP derivado**: [PRP-005](PRP-005-growth-metricas.md)

### Fase 6: Orquestacion Agentica
**Objetivo**: integrar el runtime agentico como capa de coordinacion de agentes internos con roles definidos, outputs estructurados y memoria persistente, usando AI SDK v6 como framework de orquestacion.
**Validacion**: los cuatro agentes principales pueden ejecutar propuestas controladas y dejar trazabilidad completa en generation_runs y learning_notes.
**PRP derivado**: [PRP-006](PRP-006-runtime-agentico.md)

### Fase 7: Aprobaciones Humanas
**Objetivo**: implementar la capa de humano-en-el-loop para publicacion, pricing, campanas y cambios de prompts maestros.
**Validacion**: ninguna accion critica cambia de estado sin un registro de aprobacion valido.
**PRP derivado**: [PRP-007](PRP-007-human-in-the-loop.md)

### Fase 8: Aprendizaje Progresivo
**Objetivo**: consolidar feedback humano, resultados de campana y patrones reutilizables para mejorar prompts, plantillas y priorizacion.
**Validacion**: el sistema genera recomendaciones accionables basadas en desempeno historico y feedback validado.
**PRP derivado**: [PRP-008](PRP-008-aprendizaje-progresivo.md)

### Fase 9: Validacion Final y Deploy
**Objetivo**: sistema funcionando end-to-end para producir, publicar, medir y mejorar al menos una guia real.
**Validacion**:
- [ ] `npm run typecheck` pasa
- [ ] `npm run build` exitoso
- [ ] Playwright screenshot confirma UI base
- [ ] Se puede crear una guia, exportarla, publicarla y registrar metricas
- [ ] Los criterios de exito del PRP estan cumplidos
**PRP derivado**: [PRP-009](PRP-009-hardening-deploy.md)

---

## Roadmap de PRPs Derivados

| PRP | Nombre | Fase(s) | Alcance | Estado |
|-----|--------|---------|---------|--------|
| PRP-001 | Fundaciones y Auth | Fase 1 | Auth, workspaces, workspace_members, layout base, navegacion, RLS multi-tenant | PENDIENTE |
| PRP-002 | Factory de Guias | Fase 2 | CRUD guias, versionado, content_json, quality score, exportacion PDF, guide_assets | PENDIENTE |
| PRP-003 | Capa Comercial | Fase 3 | Productos, landing pages, checkout externo (Hotmart/Etsy), UTMs | PENDIENTE |
| PRP-004 | Research Engine | Fase 4 | Conectores YouTube/Reddit/blogs, research_runs, research_sources, research_insights, Google AI API para sintesis | PENDIENTE |
| PRP-005 | Growth y Metricas | Fase 5 | Campanas Meta, creatives, performance_snapshots, dashboard comparativo | PENDIENTE |
| PRP-006 | Runtime Agentico | Fase 6 | 4 agentes custom sobre AI SDK v6, generation_runs, agent memory, tool definitions | PENDIENTE |
| PRP-007 | Human-in-the-Loop | Fase 7 | Sistema de aprobaciones, gates de publicacion/pricing/campanas/prompts | PENDIENTE |
| PRP-008 | Aprendizaje Progresivo | Fase 8 | learning_notes, feedback loops, recomendaciones basadas en datos, prompt evolution | PENDIENTE |
| PRP-009 | Hardening y Deploy | Fase 9 + extras | Security headers, rate limiting, env validation, Docker + Dokploy, dominio SSL | PENDIENTE |

> **YAGNI**: Cada PRP se detalla completamente cuando se va a implementar esa fase, no antes.

---

## Aprendizajes (Self-Annealing)

> Esta seccion CRECE con cada error encontrado durante la implementacion.

*(Sin aprendizajes aun - el PRP no ha sido implementado)*

---

## Gotchas

- [ ] No tratar el runtime agentico como producto final; usarlo como capa de coordinacion interna
- [ ] RLS debe habilitarse en la MISMA migracion que crea la tabla, no despues
- [ ] `generateText` > `generateObject` para prompts largos (>5000 chars) con Gemini
- [ ] PostgREST trunca silenciosamente a 1000 filas - paginar con limit + offset
- [ ] Validar env vars al arrancar con Zod en `src/lib/env.ts`
- [ ] content_json en guide_versions es JSONB - definir schema Zod para validar estructura

## Anti-Patrones

- NO crear nuevos patrones si los existentes funcionan
- NO ignorar errores de TypeScript
- NO hardcodear valores (usar constantes)
- NO omitir validacion Zod en inputs de usuario
- NO usar `any` (usar `unknown`)
- NO publicar contenido sin aprobacion humana

---

*PRP pendiente aprobacion. No se ha modificado codigo.*
