# Aftercare Workforce Tracker

Local Next.js + TypeScript application for HR teams in the funeral industry to track terminations, open vacancies, and staged replacement matches across multiple U.S. locations.

## What it does

- Imports safe employee workforce data from CSV.
- Detects terminations and creates open vacancy tracking events.
- Detects new hires and proposes the next valid replacement based on location and job title.
- Keeps all staged changes visible for HR review instead of silently finalizing them.
- Enforces local role-based access for `HR Admin` and `Location HR`.
- Presents employees, vacancies, replacements, and audit history in editable spreadsheet-style views.

## Tech stack

- Next.js App Router
- TypeScript + React
- Prisma + SQLite
- TanStack Table for spreadsheet-style grid behavior
- Vitest for core business-logic tests

## Safe data policy

This app intentionally rejects unsupported columns such as SSNs, bank details, or payroll-only attributes. The import path only accepts the fields documented in [`examples/hris-import-sample.csv`](/C:/Projects/hr-website/examples/hris-import-sample.csv).

## Matching logic

The first version uses a deterministic matching engine in [`lib/matching/engine.ts`](/C:/Projects/hr-website/lib/matching/engine.ts):

1. Find still-open vacancies.
2. Filter to the same location.
3. Filter to the same job title.
4. Exclude vacancies opened after the new hire effective date.
5. Choose the earliest still-open vacancy.
6. Stage the result as `PROPOSED` instead of silently confirming it.
7. Move the record to `REVIEW_NEEDED` if the detected move looks like a title or location mismatch.

## Edge-case behavior

- Multiple vacancies with the same title and location are resolved FIFO by `vacancyOpenedAt`.
- Imported records are upserted by `employeeId` to reduce duplicates on repeated imports.
- Rehires use `rehireDate` as the effective start date when present.
- Out-of-order imports do not backfill impossible matches because a hire must start on or after the vacancy open date.
- Internal promotions and title/location changes are surfaced as `REVIEW_NEEDED` instead of being auto-confirmed.
- Employees without a matching vacancy remain active and unassigned until HR reviews them.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
copy .env.example .env
```

3. Generate the database, apply the initial migration, and seed sample data:

```bash
npm run db:setup
```

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) and choose one of the seeded HR users from the login page.

## Seeded users

- `Maria Santos` - `HR Admin` with full access
- `Caleb Reed` - `Location HR` scoped to Houston
- `Noelle Ross` - `Location HR` scoped to Chicago

## Main routes

- `/` dashboard
- `/employees`
- `/vacancies`
- `/replacements`
- `/audit`
- `/import`
- `/settings`

## Testing

```bash
npm test
```

## Notes for future extension

- Swap the CSV import service for a real HRIS adapter behind the same import service boundary.
- Expand matching confidence rules beyond exact title/location matching.
- Add stronger authentication if the app moves beyond local internal use.
