# PRP-004: Research Engine

> **Estado**: PENDIENTE
> **Fecha**: 2026-04-23
> **Proyecto**: Guides Fabric
> **Fase PRP-000**: Fase 4

---

## Objetivo

Implementar la capa de investigacion de mercado y tendencias con conectores de fuentes, corridas de investigacion, extraccion de senales y sintesis con Google AI API.

## Alcance

- Conectores: YouTube Data API, Reddit API, Web/blog crawling
- Tabla `research_runs` con estados de ejecucion
- Tabla `research_sources` con metadata y extracted_text
- Tabla `research_insights` con scoring (demand, competition, monetization, confidence)
- Sintesis accionable via Google AI API

## Validacion

- El sistema puede ejecutar una investigacion, guardar fuentes, consolidar insights y generar una lista priorizada de oportunidades

---

*Detalle completo se genera al iniciar implementacion de esta fase.*
