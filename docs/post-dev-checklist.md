# Post-development checklist and pending fixes

This document tracks items to verify or fix after core feature development.

## Expo (supabase-expo)
- TypeScript noise from React 19 + React Native typings
  - Status: Suppressed during development via tsconfig and VS Code settings
  - Long-term fix: Align to Expo SDK-supported React/React Native versions (pin React 18)
  - Quick checks before release:
    - Launch app on iOS/Android/Web, verify navigation and auth flows
    - Run EAS build or local prebuild per platform
- i18n setup
  - Updated to use `react-i18next`, `Localization.getLocales()`, `compatibilityJSON: 'v4'`
  - Verify language switch persists using storage
- Missing ambient types
  - Added `src/types/invariant.d.ts` to silence TS7016 for `invariant`

## Next.js (web)
- Sidebar UX
  - Modern active highlight and back button implemented
  - Verify for nested routes across roles
- Superadmin
  - Academic years CRUD + single active guard
  - Users management (role + school assignment)
- School admin (Sprint 2)
  - Classes, Sections, Subjects CRUD
  - Verify RLS only returns tenant-scoped data

## Database / Supabase
- Per-school academic year
  - Migration adds `academic_years.school_id`
  - Unique active per school via partial index
  - RLS updated for school scoping; superadmin retains full access
- Triggers / functions
  - `get_current_academic_year_id(p_school_id uuid)` introduced
  - Legacy usages should be reviewed and updated

## Release hygiene
- Seed data
  - Minimal tenants, academic years, users, and sample classes/sections/subjects
- Observability
  - Enable logging and error reporting (Sentry/Crashlytics optional)
- Backups
  - Configure nightly database backups in Supabase

