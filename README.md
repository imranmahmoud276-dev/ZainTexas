# Zain Texas - POS & Business Management System

Mobile-first POS and business management web app for Texas Coffee House (Worabe, Ethiopia).
Roles: Owner and Employee. Languages: English and Amharic. Online only.

## Stack
- Client: React + Vite + TypeScript + Tailwind (`/client`)
- Server: Node.js + Express + TypeScript + Prisma 7.10.1 + PostgreSQL (`/server`)

## Structure (feature folders)
- `client/src/features/<feature>/` - pages, components, api, types
- `client/src/shared/`, `client/src/i18n/` - owned by Imran
- `server/src/modules/<module>/` - routes, controller, service
- `server/src/shared/` - middleware, config, utils (owned by Imran)

## Setup
1. Node 24 (`nvm install 24`)
2. `cd client && npm install && npm run dev`
3. `cd server && npm install`
4. Copy `server/.env.example` to `server/.env` and fill in your own values
5. `cd server && npx prisma migrate deploy && npx prisma generate` (creates/updates the local Prisma client after migrations exist)
6. `cd server && npm run dev`

## Phases
- Phase 1: login and roles, products, POS orders, payments, daily sales report, expenses
- Phase 2: inventory, cash count, weekly/monthly reports, export
- Not planned: credit sales, receipts, offline mode

## Team
- Imran: schema, auth, shared layouts, i18n, employees, settings
- Reem: POS, orders, order history
- AnbuHabib: products, expenses (later inventory)
- Niana: reports, dashboard, deployment

## Rules
- Never commit `.env`
- Work on your own branch and open a pull request into `main`
- Only Imran edits `schema.prisma`; ask him for changes
- Stay inside your own feature folder
