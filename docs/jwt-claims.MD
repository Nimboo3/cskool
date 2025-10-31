# Custom JWT Claims for Multi-Tenancy (Supabase)

> Goal: put `role` and `school_id` into the access token so RLS can use them directly, reducing table lookups and making policies simpler and faster.

## Why we care
- Performance: RLS can read claims without querying `profiles` on every request.
- Simpler policies: `auth.jwt()->>'school_id' = students.school_id` is clearer than subqueries.
- Storage policies: easier to scope buckets/folders by `school_id` claim.

## Two viable strategies

1) No custom claims (current state, safe-by-default)
- RLS reads tenant/role from `public.profiles` using `auth.uid()`.
- Pros: Works on hosted Supabase without special privileges; easy to reason about.
- Cons: Extra subqueries in policies; a bit more CPU/latency; policies more verbose.

2) Custom claims (future, recommended when allowed)
- Put `role` and `school_id` in the token via a function in the `auth` schema.
- Pros: Cleaner, faster policies; better for storage and complex joins.
- Cons: On hosted Supabase, creating functions in `auth` schema can fail with `permission denied for schema auth`. Requires elevated privileges or self-hosting.

## Current state in this repo
- We use Strategy #1 (profile lookups) because hosted Supabase returned:
  `ERROR: 42501: permission denied for schema auth`
- All RLS examples in `docs/setup.MD`/`docs/rules.MD` rely on subqueries like:
  ```sql
  SELECT school_id FROM public.profiles WHERE id = auth.uid()
  ```
- This is secure and okay for MVP. We can switch to claims later without breaking clients.

## When to switch to custom claims
- You’re hitting performance ceilings due to heavy joins/subqueries in policies.
- You want simpler storage policies per-tenant.
- You have the permissions to create/replace functions in `auth` schema:
  - Either via Supabase support/elevations
  - Or by self-hosting Supabase where you control roles

## Implementation plan (later)

### A) Create the custom claims function (preferred pattern)

- Function signature is important; PostgREST/GoTrue reads this to enrich tokens.
- You will need permission to create a function in `auth` schema. If you cannot, skip to “Fallback pattern”.

```sql
-- Add `role` and `school_id` into JWT
CREATE OR REPLACE FUNCTION auth.jwt()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'role',      (SELECT role      FROM public.profiles WHERE id = auth.uid()),
    'school_id', (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );
$$;

-- Allow the auth system to execute it
GRANT EXECUTE ON FUNCTION auth.jwt() TO supabase_auth_admin;
```

Test:
```sql
-- After signing in from a client, run:
SELECT current_setting('request.jwt.claims', true) AS raw;
-- And in policies you can do:
--   (auth.jwt()->>'school_id')::uuid
```

Update RLS policies to use claims:
```sql
-- Example: parents see their children’s students in same school
CREATE POLICY students_select_by_school_claim ON public.students
FOR SELECT USING (
  students.school_id = (auth.jwt()->>'school_id')::uuid
);
```

Storage example (bucket: `school-data`):
```sql
CREATE POLICY "School files access" ON storage.objects
FOR SELECT USING (
  bucket_id = 'school-data'
  AND (storage.foldername(name))[1] = auth.jwt()->>'school_id'
);
```

Note: users must sign out/in after role/school changes to refresh the token.

### B) Fallback pattern (works without `auth` privileges)

Continue using profile lookups in policies:
```sql
-- Example: teachers can read students in their own school
CREATE POLICY students_select_by_school_profile ON public.students
FOR SELECT USING (
  students.school_id = (
    SELECT school_id FROM public.profiles WHERE id = auth.uid()
  )
);
```

For Storage policies without claims, prefer signed URLs issued by a server action that checks `profiles` first. It avoids complex policies until you move to custom claims.

## Migration from profile-lookups to claims (step-by-step)

1) Preconditions
- You can successfully create `auth.jwt()` (try in SQL editor).
- You have a backout plan (drop function, revert policies).

2) Introduce `auth.jwt()`
- Create the function and grant execute as shown above.

3) Add parallel policies using claims (don’t remove old ones yet)
- For each table, add a new claim-based policy alongside the old one.
- Verify with a test user that both continue to permit as expected.

4) Rotate sessions (ask users to re-login)
- Tokens minted before step 2 won’t have the new claims.

5) Remove legacy policies
- After confidence, remove the profile-lookup policies to simplify surface area.

6) Storage policies
- Switch to claim-based storage policies. Verify signed URL issuance works as before.

Rollback
- If issues occur, drop the claim-based policies and remove `auth.jwt()`.
- Keep the profile-lookup policies in place as the safe baseline.

## Troubleshooting

- ERROR: 42501: permission denied for schema auth
  - Hosted Supabase often restricts writes in `auth` schema for non-admin roles.
  - Options:
    - Open a ticket with Supabase to request the necessary permission
    - Self-host Supabase where you control roles
    - Continue with the fallback strategy (profile lookups)

- Claims not visible in session
  - Users must sign out/in after role/school changes so the new token contains updated claims.

- Policy errors referencing `auth.jwt()`
  - Ensure the function exists and the calling role has EXECUTE privilege.
  - Use `current_setting('request.jwt.claims', true)` to inspect raw claims quickly.

## Quick reference snippets

Check claims at runtime:
```sql
SELECT current_setting('request.jwt.claims', true)::json AS claims;
```

Claim-based filter example:
```sql
USING (table.school_id = (auth.jwt()->>'school_id')::uuid)
```

Profile-based filter example:
```sql
USING (table.school_id = (SELECT school_id FROM public.profiles WHERE id = auth.uid()))
```

## Decision log
- MVP: Use profile-based RLS (no `auth` schema writes). Simple and production-safe.
- Future: Switch to claims when permitted to create `auth.jwt()` or when we self-host.

---
Last updated: 2025-10-24
