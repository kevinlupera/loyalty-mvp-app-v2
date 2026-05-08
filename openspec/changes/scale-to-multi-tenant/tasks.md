# Tasks: scale-to-multi-tenant

## 1. Infrastructure & Data
- [ ] 1.1 Crear migración D1 con tablas `companies`, `users`, `memberships`.
- [ ] 1.2 Agregar `companyId` a `cards`, `rewards`, `notifications`, `settings`.
- [ ] 1.3 Redefinir PK/índices compuestos por `companyId`.
- [ ] 1.4 Crear tenant `legacy` y backfill de datos actuales.
- [ ] 1.5 Validar constraints `NOT NULL` y unicidad de `slug`.

## 2. Tenant Resolution
- [ ] 2.1 Implementar middleware server para resolver tenant por `Host`.
- [ ] 2.2 Inyectar `event.context.tenant` tipado.
- [ ] 2.3 Manejar casos inválidos: host sin subdominio, slug inexistente, tenant suspendido.

## 3. API Refactor (Tenant-aware)
- [ ] 3.1 Refactor `server/utils/db.ts` para que todos los métodos reciban `companyId`.
- [ ] 3.2 Actualizar rutas `cards/*` con filtros SQL por tenant.
- [ ] 3.3 Actualizar rutas `rewards/*` con filtros SQL por tenant.
- [ ] 3.4 Actualizar rutas `notifications/*` con filtros SQL por tenant.
- [ ] 3.5 Actualizar rutas `settings/*` con key compuesta por tenant.

## 4. Auth & Authorization
- [ ] 4.1 Reemplazar login global por usuarios persistidos y password hash.
- [ ] 4.2 Emitir JWT con claims `sub`, `companyId`, `role`.
- [ ] 4.3 Enforce JWT tenant match (`token.companyId == context.tenant.companyId`).
- [ ] 4.4 Aplicar autorización por rol en endpoints sensibles.

## 5. R2 Segmentation
- [ ] 5.1 Cambiar upload para guardar en `logos/{companyId}/...`.
- [ ] 5.2 Cambiar generación de QR a `qr/{companyId}/...`.
- [ ] 5.3 Cambiar rutas `/logos/*` y `/qr/*` para resolver keys por tenant.

## 6. Domain & Ops
- [ ] 6.1 Configurar wildcard DNS `*.dominio.com` en Cloudflare.
- [ ] 6.2 Validar wildcard TLS/certificados.
- [ ] 6.3 Definir vars de dominio/base en `wrangler.jsonc`.

## 7. Verification
- [ ] 7.1 Crear tests de aislamiento A/B (lectura/escritura cruzada prohibida).
- [ ] 7.2 Crear tests de tenant resolution por host.
- [ ] 7.3 Crear tests auth/rol por endpoint.
- [ ] 7.4 Verificar performance básica con índices y paginación en listados.
