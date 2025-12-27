<!-- copilot-docs/repo-structure.md -->
# Repository Structure (Canonical)

```
/apps
  /pos        (Angular 20.2.0 + Bootstrap)
  /kds        (Angular 20.2.0 + Bootstrap)
  /admin      (Angular 20.2.0 + Bootstrap)

/services
  /iam-service
  /tenant-service
  /audit-service
  /catalog-service
  /pricing-service
  /order-service
  /kitchen-service
  /payment-service
  /invoicing-tax-service
  /inventory-service   (stub only in MVP)

/libs
  /contracts       (OpenAPI + AsyncAPI + shared DTOs, versioned)
  /observability   (logging/tracing/metrics wrappers)
  /i18n            (locale packs; Arabic-first)
  /ui              (Bootstrap theming + shared components)

/copilot-docs       (this folder: universal source of truth)

/infra
  docker-compose.yml (dev)
  k8s/helm/terraform  (post-MVP)
```

**Last updated:** 2025-12-25
