# CSkool — Multi-tenant School Management (Next.js)

This directory contains the web frontend for CSkool: a multi-tenant school management application built with Next.js 15, Tailwind CSS, and Supabase.

The web app provides role-based dashboards for superadmins, school admins, teachers, and parents. Key features include:

- Tenant (school) management
- User profiles and role management
- Student records and class/section support
- Attendance marking and aggregation
- Marks/grades and homework assignments
- Announcements and lightweight audit logging

This repository was originally bootstrapped from a SaaS template and has been adapted for the CSkool multi-tenant model. See the project docs for migration and setup details.

## Quickstart (local)

1. Start local Supabase (recommended): configure `supabase` folder and run the Supabase Docker stack.
	- See `docs/setup.MD` for environment guidance.

2. Copy environment file and add Supabase keys in `nextjs/.env.local`.

3. Install dependencies and run the dev server from the `nextjs` folder:

```bash
cd nextjs
npm install
npm run dev
```

Visit http://localhost:3000 to open the app. Sign in to be redirected to your role dashboard.

## Project docs

Primary documentation lives in the `docs/` folder. Important files:

- `docs/setup.MD` — local setup and migration strategy
- `docs/rules.MD` — security rules and RLS guidance for multi-tenancy
- `docs/profile-creation.MD` — profile and onboarding notes

## Contributing & Security

Before committing new code, run lint and type checks and follow the security checklist in `docs/rules.MD`. Do not commit service role keys or other secrets.

## Contact

For project questions or support contact: support@cskool.app

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
