# Architecture and design — Courier & Parcel Operations Platform

## Architecture overview

This project uses the initialized React, Express, tRPC, Drizzle ORM, and MySQL-compatible starter. The browser application presents role-specific pages. tRPC procedures validate input and authorize operations on the server. Drizzle provides typed relational access, and managed MySQL stores accounts, bookings, and parcel status events. The frontend never connects directly to the database.

```text
Browser (React)
    │ tRPC over HTTP
    ▼
Express + tRPC (authentication, validation, roles, business rules)
    │ Drizzle ORM
    ▼
Managed MySQL-compatible relational database
```

## Project structure

- `client/src/pages/` — registration, login, dashboards, booking, parcel search and tracking pages.
- `client/src/components/` — shared navigation, form controls, tables, status timeline, and feedback.
- `server/routers.ts` and feature routers — typed API operations.
- `server/db.ts` and focused query modules — database access.
- `drizzle/schema.ts` and `drizzle/` — relational schema and migrations.
- `docs/` — SRS, diagrams, testing, installation, user manual, report, and viva notes as they are produced.

## Identity and authorization

Use the platform's default Manus OAuth login unless a custom provider is explicitly selected. This authenticates a platform identity; application-level roles remain separate. Backend procedures must check the persisted role and ownership before reading or changing parcel data. Never accept a role supplied by the client. Registration in this MVP means creating/using an authenticated account through the selected login, followed by role-aware application access; it does not invent a password form.

## Data model direction

The first relational model will include users, parcels, and parcel status events. A parcel belongs to its booking customer. Status events belong to one parcel and record status, event time, actor, and optional operational note. Tracking reference is unique. Final fields, constraints, and transitions are to be recorded with the ER design before migrations are applied.

## Design direction

Possible directions considered: **Quiet operations editorial** (0.08): restrained green and warm-neutral palette with high legibility; **Waybill ledger** (0.06): paper-inspired forms and shipment labels; **Control-room terminal** (0.04): dense dark operational panels.

Selected: **Quiet operations editorial**.

- **Design movement:** modern service operations interface with editorial typography and calm, precise data presentation.
- **Core principles:** status at a glance; short, clear forms; role clarity; mobile-friendly operations.
- **Color philosophy:** deep forest green signals action and completed progress; muted amber marks in-progress or attention states; warm off-white keeps operational tables readable.
- **Layout paradigm:** a compact top navigation and a left-aligned operational workspace, with overview metrics above focused task panels. On narrow screens, navigation collapses and cards replace wide tables.
- **Signature elements:** a parcel-status timeline; tracking reference chip; restrained stage-color indicators.
- **Interaction philosophy:** actions confirm or explain their outcome; destructive or state-changing actions are guarded; no decorative control appears clickable unless it works.
- **Animation:** brief transitions on panel and status changes; honor reduced-motion preferences; avoid continuous decorative motion.
- **Typography system:** system sans-serif for application data and controls, with a modest serif accent only for key page headings.
- **Brand essence:** a clear parcel operations workspace for small courier teams; dependable, direct, considered.
- **Brand voice:** concise and helpful. Examples: “Enter a tracking reference to see the latest update.” “Parcel status saved.”
- **Wordmark and logo:** a simple parcel outline with a small route mark beside the product name.
- **Signature brand color:** forest green.

## Security and error handling

All protected procedures use authenticated server context and explicit role/ownership checks. Validate inputs on the server. Return safe user-facing errors and keep credentials, password material, SQL values, and stack traces out of browser messages and logs. Respect the starter's platform authentication/session contract.

## Testing and database safety

Write tests for status transitions, tracking lookup, role boundaries, and validation. Use the isolated test environment for migrations and database-write/full-stack testing; the managed development and published applications share the same database. Do not seed production-like records during verification.

## Deployment

Use the existing managed server/database, port, and server-capable deployment baseline. Keep schema changes in migrations. Document environment setup and database migration steps. Live publication is a separate action and will not be claimed until confirmed.
