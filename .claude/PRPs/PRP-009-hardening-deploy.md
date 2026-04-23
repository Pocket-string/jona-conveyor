# PRP-009: Hardening y Deploy

> **Estado**: PENDIENTE
> **Fecha**: 2026-04-23
> **Proyecto**: Guides Fabric
> **Fase PRP-000**: Fase 9 + extras

---

## Objetivo

Sistema funcionando end-to-end con security hardening y deploy a produccion.

## Alcance

- Security headers (CSP, X-Frame-Options, X-Content-Type-Options)
- Rate limiting en endpoints publicos y AI
- Env validation con Zod en `src/lib/env.ts`
- Docker multi-stage + Dokploy en VPS
- Dominio SSL configurado
- Validacion final: typecheck, build, Playwright screenshots

## Validacion

- [ ] `npm run typecheck` pasa
- [ ] `npm run build` exitoso
- [ ] Playwright screenshot confirma UI base
- [ ] Se puede crear una guia, exportarla, publicarla y registrar metricas
- [ ] Los criterios de exito del PRP-000 estan cumplidos

---

*Detalle completo se genera al iniciar implementacion de esta fase.*
