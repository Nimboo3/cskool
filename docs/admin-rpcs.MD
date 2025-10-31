# Admin RPCs for Superadmins

This doc describes the superadmin-only RPCs added to the database and how the Web and Mobile apps should use them.

## Why RPCs?

- Security: Mutations run as SECURITY DEFINER functions guarded by `require_superadmin()`.
- Typing: The client gets strict types for parameters and return rows via `Database["public"]["Functions"]`.
- Simplicity: The Web admin calls `rpc()` instead of writing ad-hoc SQL; RLS stays intact for all other access.

## Overview

New helpers and functions added by the migration:

- `public.require_superadmin()` – raises `forbidden: superadmin only` if the caller isn't a superadmin.
- `public.set_updated_at()` – trigger function to maintain `updated_at` on updates to `profiles` and `schools`.
- Case-insensitive unique index and format check for `schools.subdomain`.
- Admin RPCs (SECURITY DEFINER):
  - `public.admin_create_school(p_name text, p_subdomain text default null) returns schools`
  - `public.admin_set_school_active(p_school_id uuid, p_is_active boolean) returns schools`
  - `public.admin_update_profile_role(p_user_id uuid, p_new_role public.user_role) returns profiles`
  - `public.admin_assign_user_school(p_user_id uuid, p_school_id uuid) returns profiles`

All four RPCs are granted to `authenticated` but are internally guarded; only superadmins pass the guard.

## Client Usage

From Next.js server actions or route handlers:

```ts
import { createClient } from '@/src/lib/supabase/server';

export async function createSchoolAction(formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get('name') ?? '').trim();
  const subdomain = (formData.get('subdomain') as string | null)?.trim() || null;
  const { data, error } = await supabase.rpc('admin_create_school', {
    p_name: name,
    p_subdomain: subdomain,
  });
  if (error) throw error;
  return data; // typed as row of schools
}
```

Update school active flag:

```ts
await supabase.rpc('admin_set_school_active', {
  p_school_id: schoolId,
  p_is_active: true,
});
```

Update user role:

```ts
await supabase.rpc('admin_update_profile_role', {
  p_user_id: userId,
  p_new_role: 'teacher',
});
```

Assign a user's school (or clear by passing `null` if you later change signature to `uuid?`):

```ts
await supabase.rpc('admin_assign_user_school', {
  p_user_id: userId,
  p_school_id: schoolId,
});
```

## Errors and Edge Cases

- Non-superadmin callers receive `forbidden: superadmin only`.
- `admin_set_school_active`: `school not found` if the uuid doesn't exist.
- `admin_update_profile_role` and `admin_assign_user_school`: `profile not found` if no profile row.
- `admin_create_school`:
  - `subdomain` is normalized to lowercase and trimmed.
  - Unique constraint is case-insensitive; duplicates (e.g. `Acme` vs `acme`) will error.
  - Format check enforces `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$` when subdomain is not null.

## Migration File

Saved as `supabase/migrations/20251025123000_admin_rpcs.sql`.

## Follow-up in Web Admin

- Refactor `nextjs/src/app/app/superadmin/actions.ts` to replace direct DML with these RPCs.
- Remove any residual `as any` casts around inserts/updates once RPCs are used.
- Keep `ensureSuperadmin()` guard in UI/actions to fail fast before hitting the database.

## Testing Notes

- After running `supabase start` and applying migrations, sign in as a superadmin and verify:
  - Create a new school; toggle active; update a user's role; assign school.
  - Non-superadmin accounts should receive a 403-like error from RPCs.

