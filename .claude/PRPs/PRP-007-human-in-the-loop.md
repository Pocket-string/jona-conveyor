# PRP-007: Human-in-the-Loop

> **Estado**: PENDIENTE
> **Fecha**: 2026-04-23
> **Proyecto**: Guides Fabric
> **Fase PRP-000**: Fase 7

---

## Objetivo

Implementar la capa de humano-en-el-loop para publicacion, pricing, campanas y cambios de prompts maestros.

## Alcance

- Tabla `approvals` con action_types (publish_guide, publish_landing, activate_campaign, scale_budget, change_pricing, update_master_prompt)
- Gates de aprobacion en flujos criticos
- UI de aprobacion/rechazo con notas
- Ninguna accion critica sin registro de aprobacion

## Validacion

- Ninguna accion critica cambia de estado sin un registro de aprobacion valido

---

*Detalle completo se genera al iniciar implementacion de esta fase.*
