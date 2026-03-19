# Web App

Frontend dashboard for Porus content planning, library management, integrations, and analytics views.

## Stack

- React + TypeScript
- Vite
- TanStack Router
- TanStack Query
- Tailwind + component primitives

## Run Locally

From repository root:

~~~bash
pnpm install
cp apps/web/.env.example apps/web/.env
pnpm --filter @porus/web dev
~~~

## Main Product Areas

- Content Library: upload assets and manage draft content
- Content Planner: calendar scheduling and post orchestration
- Integrations: connect Instagram accounts and manage connection state

## Planner UX Notes

- Schedule time defaults to the next hour to reduce accidental past-time entries.
- Platform selection uses checkbox-style controls in the new post dialog.
- Library rows prioritize compact metadata and avoid caption overflow in selection lists.

## API Dependencies

The app expects the backend API to provide:

- integration catalog
- Instagram OAuth URL and callback result handling
- content library CRUD
- planner schedule and calendar APIs

## Docs

- docs/STRUCTURE.md
- ../../docs/CONTENT_PLANNER.md
- ../../docs/CONTENT_LIBRARY.md
