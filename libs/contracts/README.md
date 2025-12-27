# libs/contracts

Home for versioned **API contracts**:

- OpenAPI (REST)
- AsyncAPI (events)
- Shared DTO schemas

MVP rules:

- Contracts are the source of truth; services/apps consume them.
- No business logic here.

## Versioning rules

- Each service must publish a versioned OpenAPI document at `services/<service>/openapi/v{N}.yaml`.
- Breaking changes require a new file/version (e.g. `v2.yaml`).
- Unversioned OpenAPI files (e.g. `openapi.yaml`) are not allowed.

## Validate contracts

From repo root:

```bash
pnpm -C libs/contracts validate
```

This validates:

- all `services/*/openapi/v*.yaml` OpenAPI 3.1 specs
- shared `$ref` usage (error/pagination/headers)

## AsyncAPI (events)

AsyncAPI is a placeholder to document event contracts early. See `libs/contracts/asyncapi/asyncapi.yaml`.
