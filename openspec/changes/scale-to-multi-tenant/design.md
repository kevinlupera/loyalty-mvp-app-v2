# Design: Multi-tenant foundation for loyalty-mvp-app

## 1. Problem

El sistema actual es single-tenant: DB, auth y storage comparten espacio global sin segmentación. Esto impide escalar de forma segura para múltiples empresas.

## 2. Architecture Decision

### Decision
Adoptar **Shared DB + row-level isolation** en D1 con `companyId` obligatorio.

### Rationale
- Menor complejidad operativa inicial.
- Menor costo y time-to-market.
- Permite evolucionar a sharding/DB por tenant sin rediseñar capa de dominio.

### Future Evolution
Agregar `dbShard`/`dataRegion` en `companies` para routing por tenant enterprise.

## 3. Data Model

## Nuevas tablas
- `companies(id, slug UNIQUE, name, status, createdAt, updatedAt)`
- `users(id, email UNIQUE, passwordHash, createdAt, updatedAt)`
- `memberships(userId, companyId, role, createdAt, PRIMARY KEY(userId, companyId))`

## Tablas existentes (tenantizadas)
- `cards(companyId, objectId, data, PRIMARY KEY(companyId, objectId))`
- `rewards(companyId, id, data, PRIMARY KEY(companyId, id))`
- `notifications(companyId, id, data, PRIMARY KEY(companyId, id))`
- `settings(companyId, key, data, PRIMARY KEY(companyId, key))`

## Índices recomendados
- `cards(companyId, barcodeValue)`
- `notifications(companyId, sentAt DESC)`
- `companies(slug)`

## 4. Request Routing by Subdomain

1. Parsear `Host` en middleware server.
2. Resolver `slug` desde subdominio.
3. Buscar `company` por `slug`.
4. Inyectar `event.context.tenant = { companyId, slug }`.
5. Rechazar request si no hay tenant válido.

## 5. AuthN/AuthZ

### JWT Claims
- `sub` = userId
- `companyId`
- `role` (`owner|admin|staff`)

### Reglas
- JWT **MUST** coincidir con tenant resuelto por subdominio.
- Endpoints sensibles **MUST** chequear rol.

## 6. Storage Design (R2)

Namespace por tenant:
- `logos/{companyId}/{file}`
- `qr/{companyId}/{file}`

Las rutas públicas de serving **MUST** reconstruir key desde tenant actual y no aceptar key global arbitraria.

## 7. Migration Plan

1. Crear tenant `legacy`.
2. Agregar columnas `companyId` nullable temporalmente.
3. Backfill de registros existentes a `legacy`.
4. Cambiar PK/índices y establecer `NOT NULL`.
5. Deploy backend tenant-aware.
6. Activar enforce estricto + remover fallback.

## 8. Sequence (alta empresa + uso)

```mermaid
sequenceDiagram
  participant U as Usuario Admin
  participant A as App
  participant M as Tenant Middleware
  participant DB as D1
  participant S as R2

  U->>A: Signup empresa (slug=acme)
  A->>DB: INSERT companies/users/memberships
  U->>A: Accede acme.dominio.com
  A->>M: Request with Host
  M->>DB: Resolve company by slug
  DB-->>M: companyId
  M-->>A: event.context.tenant
  A->>DB: Query WHERE companyId=?
  A->>S: Put/Get logos|qr under companyId namespace
```

## 9. Observability

- Logging estructurado con `companyId`, `route`, `status`, `latencyMs`.
- Métricas por tenant (error rate, p95 latency, request volume).
