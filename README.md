# Zenve Doctors — Frontend

The doctor-facing app for Care Vet Hospital — login, account creation
(pending admin approval), appointments, patients, digital prescriptions,
follow-up reminders, medicine inventory, billing and a doctor profile page.
Built with React, Vite, Tailwind CSS and React Router.

This is one piece of a larger platform — see the root `README.md` (one
folder up) for how it connects to `zenve-doctors-backend` and the separate
`zenve-admin-frontend` / `zenve-admin-backend` approval CRM.

## Design notes

- **Palette** — a clinical pine-green (`brand`) on a pale sage-paper
  background, with warm marigold (`amber`) for pending/attention states and a
  clay red (`danger`) for anything overdue or low stock.
- **Type** — Fraunces (display) for headings and numerals that should feel
  considered, Inter for UI text, and IBM Plex Mono for anything data-like:
  weights, vitals, invoice amounts, prescription IDs.
- **Species tag system** — every pet is tagged with a small colored dot that
  encodes its species (dog, cat, cattle, rabbit, parrot), echoing the
  color-coded paper folder tabs many vet clinics use to sort case files by
  animal type. The same dot appears in schedules, patient tables, invoices and
  prescriptions so a species is recognizable at a glance.

## Getting started

This app needs `zenve-doctors-backend` running (default `http://localhost:4000`)
for login/signup to work. From this folder:

```bash
cp .env.example .env   # defaults to http://localhost:4000/api
npm install
npm run dev
```

Then open the printed local URL in your browser. You'll land on the sign-in
page — use **Create your doctor account** to register, then approve that
account from the Admin CRM (see root README) before signing in.

## Build for production

```bash
npm run build
npm run preview
```

## Pages

- `/login`, `/signup`, `/pending-approval` — authentication flow; new accounts
  wait here until an admin approves them in the Admin CRM
- `/` — Dashboard: today's stats, schedule, vaccinations due, recent
  prescriptions and patients
- `/appointments` — full day schedule with search and a working **New
  appointment** dialog
- `/patients` — patient roster with species filters and a working **New
  patient** dialog
- `/prescriptions` — prescription list and a "New prescription" flow with a
  live, print-style preview panel
- `/follow-ups` — follow-up reminders grouped by due date
- `/inventory` — medicine stock, batches, expiry status and a working **Add
  medicine** dialog
- `/billing` — invoices, payment status and a GST export action
- `/profile` — doctor profile: professional details, fees & scheduling, and
  telemedicine verification status. Reachable from the sidebar footer (or the
  "Doctor profile" link in the mobile menu).

All data lives in `src/data/mockData.js` — swap it for a real API whenever
you're ready to wire this up to a backend. The "New appointment", "New
patient" and "Add medicine" actions currently write to local component state
(not persisted) — wire their submit handlers to your API when ready.
