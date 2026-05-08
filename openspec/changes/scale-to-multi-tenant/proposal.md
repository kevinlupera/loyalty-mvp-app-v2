# Proposal: Escalar loyalty-mvp-app a arquitectura multi-tenant

## Intent

Eliminar el riesgo de fuga de datos entre empresas y preparar el producto para escalar onboarding B2B por subdominio, con aislamiento fuerte por `companyId` en toda la plataforma.

## Scope

### In Scope
- Introducir modelo de tenant (`companies`) y membresías de usuario por tenant.
- Tenant resolution por subdominio (`{slug}.dominio.com`) en cada request.
- Aislamiento por `companyId` en D1, endpoints API, auth y R2.
- Migración de datos actuales a un tenant `legacy`.
- Hardening base: índices, paginación, rate-limit y trazabilidad por tenant.

### Out of Scope
- Facturación/suscripciones (Stripe, etc.).
- Administración cross-tenant tipo super-admin SaaS completa.
- Multi-región por tenant (deferred; se diseña para evolución).

## Approach

Se aplicará estrategia **shared database + row-level tenant isolation** (fase inicial), reforzada con middleware de resolución de tenant por host, claims JWT con `companyId`, y namespace en R2 por tenant. Se refactorizan funciones de acceso a datos para que toda operación sea `tenant-aware` y no existan queries globales.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `schema.sql` | Modified | Nuevas tablas (`companies`, `users`, `memberships`) y `companyId` en tablas existentes |
| `server/utils/db.ts` | Modified | Firma de métodos con `companyId` + queries con filtros tenant |
| `server/api/**` | Modified | Todas las rutas deben resolver y aplicar tenant en lectura/escritura |
| `server/middleware/*` | New | Middleware de tenant resolution por subdominio |
| `server/api/auth/*` | Modified | Auth multi-tenant con JWT claims `{sub, companyId, role}` |
| `server/routes/logos/*`, `server/routes/qr/*` | Modified | Paths R2 namespaced por tenant |
| `wrangler.jsonc` | Modified | Variables de dominio/base para subdominios y políticas |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Fuga de datos por endpoint no migrado | Med | Checklist obligatorio de queries y tests de aislamiento A/B |
| Rotura de datos existentes durante migración | Med | Backfill a tenant `legacy` + plan de rollback por snapshots |
| Ambigüedad auth al cambiar de subdominio | Med | Enforce de `companyId` JWT == tenant resuelto por host |
| Degradación de performance por índices insuficientes | Low/Med | Índices compuestos por `companyId` y paginación temprana |

## Rollback Plan

1. Mantener backup/snapshot de D1 previo a migraciones.
2. Mantener feature flag de tenant enforcement durante rollout inicial.
3. Si falla migración, restaurar snapshot y reactivar comportamiento single-tenant temporal.
4. Revertir namespace R2 a esquema previo únicamente si no hubo escrituras en nuevo formato.

## Dependencies

- Cloudflare DNS wildcard y TLS wildcard configurados para `*.dominio.com`.
- Definición de dominio canónico de producción.
- Gestión de secretos segura (`JWT_SECRET`, credenciales, etc.).

## Success Criteria

- [ ] Ninguna query de negocio opera sin `companyId`.
- [ ] Tenant A no puede leer/escribir datos de tenant B (tests verdes).
- [ ] Subdominio inválido o inexistente bloquea acceso a recursos tenant.
- [ ] Assets R2 quedan segmentados por tenant namespace.
- [ ] Auth emite y valida claims de tenant/rol correctamente.
