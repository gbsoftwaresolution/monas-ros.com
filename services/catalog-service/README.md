# catalog-service

Catalog primitives and menu composition for Monas ROS.

## CRUD APIs (C1-03)

- Items: `POST /items`, `GET /items`, `GET /items/:id`, `PATCH /items/:id`, `POST /items/:id/archive`
- Modifier Groups: `POST /modifier-groups`, `GET /modifier-groups`, `GET /modifier-groups/:id`, `PATCH /modifier-groups/:id`
- Modifiers: `POST /modifiers`, `GET /modifiers`, `GET /modifiers/:id`, `PATCH /modifiers/:id`
- Combos: `POST /combos`, `GET /combos`, `GET /combos/:id`, `PATCH /combos/:id`

### RBAC permissions

- `catalog:view` for read endpoints
- `catalog:manage` for write endpoints

## Verify

- `pnpm -C services/catalog-service test`
- `pnpm -C libs/contracts validate`
