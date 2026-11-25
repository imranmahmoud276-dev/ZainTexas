# Zain Texas - Business Management Web App

Full-stack web app for a coffee house and dairy lounge (Worabe, Ethiopia).
Two roles: Staff and Owner.

## Stack
- Client: React + Vite + TypeScript + Tailwind (`/client`)
- Server: Node.js + Express + Prisma + PostgreSQL (`/server`)

## Setup
1. Use Node 24 (`nvm install 24`)
2. `cd client && npm install && npm run dev`
3. `cd server && npm install`
4. Copy `server/.env.example` to `server/.env` and fill in your own values
5. `cd server && npm run dev`

## Team
- Imran: database schema, auth, layouts, Customers, Settings
- Reem: Staff Daily Entry, Sales Review
- AnbuHabib: Dashboard, Expenses, Supplier Debts
- Niana: Reports, Products, Startup & Bills, deployment

## Rules
- Never commit `.env`
- Work on your own branch, open a pull request into `main`
- Only Imran edits `schema.prisma`; others ask him
