# CareSync Client — Next-Gen Telehealth & Specialist Care Platform

Modern healthcare appointment booking frontend built with **Next.js App Router (JavaScript)**, **React**, **Tailwind CSS v4**, **HeroUI**, **Better Auth (MongoDB + JWT/JWKS)**, **Recharts**, **Motion**, and **React Hook Form + Zod**.

## Features
- Responsive Home Page, Find Specialists (server-side filtering & pagination), Doctor Details, Departments, Partner Clinics, About, Contact (support tickets), How It Works.
- Better Auth (Email/Password + Google OAuth) with role-aware route protection (`user`, `operator`, `admin`).
- Atomic slot booking flow & SSLCommerz Sandbox checkout result pages (server-verified).
- Patient Dashboard (appointments, invoices/PDF print, prescriptions, saved specialists).
- Doctor/Operator Dashboard (MongoDB aggregation analytics, schedule slot CRUD, patient queue, digital prescriptions).
- Admin Dashboard (platform analytics, doctor verification, user management, department CRUD, transactions, support tickets).
- Gemini AI Health Assistant chat with department & specialist recommendations.
- Dark / Light mode toggle (`next-themes`) & ImgBB avatar uploads.

## Environment Variables (`.env` — names only)
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_URL=
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
NEXT_PUBLIC_IMGBB_API_KEY=
```

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Demo Accounts (created via server seed script)
- **Admin:** `admin@caresync.com` / `Admin@1234`
- **Doctor:** `dr.sarah@caresync.com` / `Doctor@1234`
- **Patient:** `patient@caresync.com` / `Patient@1234`
