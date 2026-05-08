# Spec Delta: Multi-tenant isolation and subdomain tenancy

## Requirement 1: Tenant resolution by subdomain

The platform MUST resolve tenant context from the request host subdomain and reject unresolved tenants.

### Scenario 1.1 — Valid tenant subdomain
**Given** a company exists with slug `acme`
**When** a request arrives to `acme.example.com`
**Then** the server SHALL resolve the company
**And** SHALL inject `companyId` into request context

### Scenario 1.2 — Unknown subdomain
**Given** no company exists with slug `unknown`
**When** a request arrives to `unknown.example.com`
**Then** the server SHALL reject the request with tenant-not-found response

## Requirement 2: Data isolation with companyId

All business entities MUST be isolated by `companyId` at persistence and query layers.

### Scenario 2.1 — List resources
**Given** tenant A and tenant B have cards
**When** tenant A requests card list
**Then** response SHALL include only cards where `companyId = tenantA`

### Scenario 2.2 — Direct object access
**Given** a card objectId exists in tenant B
**When** tenant A requests that objectId
**Then** the API SHALL return not-found/forbidden

## Requirement 3: Tenant-aware authentication

Authentication MUST encode and enforce tenant identity.

### Scenario 3.1 — JWT issuance
**Given** a valid user membership in company X
**When** login succeeds
**Then** issued JWT SHALL include `sub`, `companyId`, and `role`

### Scenario 3.2 — Token tenant mismatch
**Given** a JWT for company X
**When** request is sent to company Y subdomain
**Then** the server SHALL reject the request as unauthorized

## Requirement 4: Tenant-segmented object storage

R2 assets MUST be namespaced by `companyId`.

### Scenario 4.1 — Upload logo
**Given** tenant A uploads a logo
**When** object is stored in R2
**Then** key SHALL be prefixed with `logos/{companyId}/`

### Scenario 4.2 — Serve QR asset
**Given** tenant A requests a QR asset URL
**When** server reads from R2
**Then** key resolution SHALL use tenant A namespace
**And** SHALL NOT allow access to tenant B namespace

## Requirement 5: Migration compatibility

The migration process MUST preserve existing data under a default tenant.

### Scenario 5.1 — Legacy data backfill
**Given** pre-existing single-tenant records
**When** migration runs
**Then** all records SHALL be assigned to `legacy` company
**And** queries SHALL remain functional after enforcing `companyId NOT NULL`
