# Folder structure convention

## Backend (`backend/src/`)

- `common/` — cross-cutting concerns shared across all modules: guards, decorators,
  exception filters, interceptors. Nothing feature-specific lives here.
- `config/` — environment variable loading and validation (`@nestjs/config`).
- `prisma/` — `PrismaService` + `PrismaModule`, imported once into `AppModule`,
  injected wherever a feature module needs DB access.
- `<feature>/` (e.g. `auth/`, `hotels/`, `rooms/`, `tickets/`, `knowledge-base/`, `chat/`) —
  one folder per domain module, each containing its own controller, service, DTOs,
  and module file. Created via `nest g module <feature>` when that feature's sprint
  starts — not scaffolded in advance.

## Frontend (`frontend/src/`)

To be finalized when Sprint 2 frontend work begins. Placeholder convention:
- `api/` — typed API client functions per resource
- `components/` — shared, reusable UI components
- `pages/` — route-level components
- `hooks/` — shared custom hooks
- `types/` — shared TypeScript types (mirroring backend DTOs where practical)

## Rule

A folder gets created when the step that needs it starts, not before. This file
gets updated at that point too, so it always reflects what actually exists,
not what's planned.