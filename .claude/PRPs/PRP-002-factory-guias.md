# PRP-002: Factory de Guias

> **Estado**: PENDIENTE
> **Fecha**: 2026-04-23
> **Proyecto**: Guides Fabric
> **Fase PRP-000**: Fase 2

---

## Objetivo

Implementar creacion de guias, versionado, score de calidad, historial y exportacion inicial a PDF.

## Alcance

- CRUD de guias con estados (draft/review/published/archived)
- Versionado con `guide_versions` y `content_json` (JSONB)
- Quality score (0-100) con checklist interno
- Exportacion a PDF via `guide_assets`
- Historial de versiones

## Validacion

- Un editor puede crear una guia, generar una version, revisarla y exportar un PDF valido

---

*Detalle completo se genera al iniciar implementacion de esta fase.*
