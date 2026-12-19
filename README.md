# Courier & Parcel Operations Platform

An original full-stack courier management MVP developed for the **IGNOU MCA_NEW, MCSP-232** project. It supports parcel booking, tracking, and operational status updates through role-based workflows.

## What the application does

- Customers book parcels and receive a unique tracking reference.
- Customers can view their own shipments and search public tracking information by reference.
- Courier staff can search shipments and record valid status updates.
- Administrators can manage staff access.
- The server validates requests, enforces role and ownership rules, and stores bookings and status history in a relational database.
- Public tracking shows approved status history and location information, not sender or recipient addresses.
- The responsive interface includes shipment search, filtering, booking forms, and status timelines.

**Authentication note:** Sign-in uses the configured Manus OAuth identity provider. The first authenticated visit provisions an application customer account; this repository does not implement a separate email/password registration flow.

## Technology and architecture

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express, tRPC
- **Database:** managed MySQL-compatible relational database
- **Data layer:** Drizzle ORM and checked-in SQL migrations
- **Testing:** Vitest and TypeScript checks

The browser calls typed tRPC endpoints. The server validates inputs, checks authentication and permissions, applies courier business rules, and accesses the database through Drizzle. The browser never connects directly to the database.

## Run and verify

This application requires Node.js, pnpm, a configured MySQL-compatible database, and the Manus authentication/platform settings used by this project. Do not commit credentials or production database values.

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

The development server uses port `3000` by default and honors `PORT`. Before sharing changes, run:

```bash
pnpm check
pnpm test
pnpm build
```

For production, `pnpm start` serves the built application. Database schema changes belong in versioned migrations under `drizzle/`; `pnpm db:migrate` applies checked-in migrations. Configure secrets through the hosting environment, not source files.

## Project documentation

- [Project introduction, problem statement, objectives, scope, and SRS](docs/01-introduction-problem-srs.md)
- [MVP implementation and known limitations](docs/02-mvp-implementation.md)
- [Architecture and design decisions](architecture.md)
- [Product requirements and acceptance criteria](requirements.md)
- Database schema: [`drizzle/schema.ts`](drizzle/schema.ts)
- Database migration: [`drizzle/0001_sleepy_avengers.sql`](drizzle/0001_sleepy_avengers.sql)
- Courier business logic: [`server/courierRouter.ts`](server/courierRouter.ts)
- Integration tests: [`server/courier.integration.test.ts`](server/courier.integration.test.ts)
- Status-rule tests: [`server/courierRules.test.ts`](server/courierRules.test.ts)

## Important scope limits

This first release does not include online payments, live GPS, route optimization, third-party courier integrations, or SMS/email notifications. It is an academic MVP, not a production logistics service. Published-site access is controlled separately by the hosting visibility setting.

## How to present this GitHub project

Use this repository to show the source code, database migration, tests, and project documentation. GitHub stores and displays those project files; it does not automatically run this app's Node.js server or managed database. For a live demonstration, use the hosted application link after its visibility is set to **Public**. Keep the repository link and live-demo link as separate items in your project presentation.
