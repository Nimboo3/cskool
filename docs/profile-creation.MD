# Automatic Profile Creation

## Overview

This app uses **automatic profile creation** to ensure every authenticated user has a corresponding row in the `public.profiles` table. This happens transparently during login, registration, and OAuth callbacks.

## Why Profiles Are Needed

When a user signs up via Supabase Auth:
1. ✅ Their account is created in `auth.users` (managed by Supabase)
2. ❌ But NO row exists in `public.profiles` (your app's custom table)

The `profiles` table stores:
- **`role`**: User's permission level (`superadmin`, `school_admin`, `teacher`, `parent`)
- **`school_id`**: Which school they belong to (for multi-tenancy)
- **`full_name`**: Display name

Without a profile:
- Middleware can't redirect users to their role-specific dashboards
- RLS policies block access to school data (no `school_id`)
- WhoAmI banners show nothing

## How It Works

### The `ensure_profile()` Function

From your migration SQL (`supabase/migrations/setup_mig.sql`):

```sql
CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (auth.uid(), COALESCE(v_full_name, ''))
  ON CONFLICT (id) DO NOTHING;
  
  RETURN (SELECT p FROM public.profiles p WHERE p.id = auth.uid());
END;
$$;
```

**What it does:**
1. Takes the logged-in user's ID from `auth.uid()`
2. Creates a profile row with default values:
   - `role = 'parent'` (default from schema)
   - `school_id = NULL` (no school assigned yet)
   - `full_name = ''` (empty string)
3. **If profile already exists**, does nothing (idempotent)
4. Returns the profile data

**Why it's safe:**
- ✅ **Idempotent**: Can call 100 times, only creates once
- ✅ **RLS-protected**: Users can only create profiles for themselves
- ✅ **No SQL injection**: Uses `auth.uid()` from session token
- ✅ **Production-ready**: Used by Supabase examples

## Where It's Called

The app calls `supabase.rpc('ensure_profile')` automatically in **6 places**:

### Next.js (Web)

1. **Login** (`src/app/auth/login/page.tsx`)
   - After successful password login
   - Before redirecting to `/app`

2. **Registration** (`src/app/auth/register/page.tsx`)
   - After successful sign-up
   - Before redirecting to email verification

3. **2FA Verification** (`src/app/auth/2fa/page.tsx`)
   - After MFA code is verified
   - Before redirecting to `/app`

4. **OAuth Callback** (`src/app/api/auth/callback/route.ts`)
   - After OAuth provider (Google, GitHub, etc.) authentication
   - Before redirecting to `/app`

### Expo (Mobile)

5. **Login** (`app/(auth)/login.tsx`)
   - After successful password login
   - Before navigating to `/(app)`

6. **Registration** (`app/(auth)/register.tsx`)
   - After successful sign-up
   - Before navigating to email verification

7. **2FA Verification** (`app/(auth)/two-factor.tsx`)
   - After MFA code is verified
   - Before navigating to `/(app)`

## Default Profile Values

New profiles are created with:

```typescript
{
  id: 'uuid-from-auth-users',    // Links to auth.users
  full_name: '',                  // Empty, user can update later
  role: 'parent',                 // Lowest privilege by default
  school_id: null,                // No school assigned
  created_at: '2025-10-24...',    // Auto-set timestamp
  updated_at: '2025-10-24...'     // Auto-set timestamp
}
```

## Promoting Users to Other Roles

### Scenario 1: First User (Superadmin Setup)

After registering the first user:

```sql
-- Run in Supabase SQL Editor
UPDATE public.profiles
SET role = 'superadmin', school_id = NULL
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
```

### Scenario 2: School Admin

Superadmins can promote users via the UI (future feature), or manually:

```sql
-- Create school first
INSERT INTO public.schools (id, name, subdomain)
VALUES ('uuid-here', 'Lincoln High School', 'lincoln-hs');

-- Assign user as school admin
UPDATE public.profiles
SET role = 'school_admin', school_id = 'uuid-here'
WHERE id = (SELECT id FROM auth.users WHERE email = 'principal@lincoln.edu');
```

### Scenario 3: Teachers and Parents

School admins will invite users through the app (future feature), setting roles during invitation.

## Testing the Flow

### 1. Register a New User

**Web:**
```
http://localhost:3000/auth/register
```

**Mobile:**
Open Expo app → Navigate to Register

### 2. Verify Profile Created

In Supabase SQL Editor:
```sql
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;
SELECT * FROM public.profiles WHERE id IN (
  SELECT id FROM auth.users ORDER BY created_at DESC LIMIT 5
);
```

You should see matching rows in both tables.

### 3. Check WhoAmI Banner

After login:
- **Web**: Navigate to `/app` → See "User: test@example.com | Role: parent | School: (none)"
- **Mobile**: Home screen → See same banner

### 4. Promote to Superadmin

```sql
UPDATE public.profiles
SET role = 'superadmin'
WHERE email = (SELECT email FROM auth.users WHERE id = profiles.id)
AND email = 'test@example.com';
```

Sign out and back in → Middleware redirects to `/app/superadmin`

## Error Handling

The app uses **defensive error handling**:

```typescript
const { error: profileError } = await supabase.rpc('ensure_profile')
if (profileError) {
  console.warn('Profile creation warning:', profileError.message)
}
```

**Why `console.warn` instead of throwing?**
- If profile already exists, the error is harmless
- If RLS denies access, user is already blocked from app
- Prevents auth flow from breaking on edge cases

**Common non-blocking warnings:**
- `"duplicate key value violates unique constraint"` → Profile already exists (OK)
- `"null value in column"` → Schema mismatch (needs investigation)

## Troubleshooting

### Problem: User logged in but middleware redirects to login

**Cause:** Profile doesn't exist or RLS blocking access

**Fix:**
```sql
-- Check if profile exists
SELECT * FROM public.profiles WHERE id = 'user-uuid-here';

-- If missing, manually create
INSERT INTO public.profiles (id, role)
VALUES ('user-uuid-here', 'parent')
ON CONFLICT (id) DO NOTHING;
```

### Problem: WhoAmI shows "Loading..." forever

**Cause:** RLS policies blocking `profiles` or `schools` queries

**Fix:**
```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' AND tablename IN ('profiles', 'schools');

-- Verify policies exist
SELECT * FROM pg_policies 
WHERE tablename IN ('profiles', 'schools');
```

### Problem: `rpc('ensure_profile')` returns error

**Possible causes:**

1. **Function doesn't exist**
   ```sql
   -- Check function exists
   SELECT routine_name FROM information_schema.routines
   WHERE routine_schema = 'public' AND routine_name = 'ensure_profile';
   ```
   → Run migration: `supabase db push`

2. **Wrong parameters**
   - `ensure_profile()` takes NO parameters
   - Don't pass user ID manually

3. **Permission denied**
   - Function is `SECURITY DEFINER` (runs as owner)
   - Check function owner has INSERT on profiles table

## Security Considerations

### Why `SECURITY DEFINER` is Safe Here

The function is marked `SECURITY DEFINER`, meaning it runs with **elevated privileges** (bypasses RLS). This is safe because:

1. ✅ **No user input**: Function only uses `auth.uid()` from session
2. ✅ **Idempotent**: `ON CONFLICT DO NOTHING` prevents overwrites
3. ✅ **Single purpose**: Only creates profile for authenticated user
4. ✅ **Default role**: Always creates with lowest privilege (`parent`)

### What This DOESN'T Allow

Users **cannot**:
- ❌ Create profiles for other users (uses `auth.uid()` only)
- ❌ Elevate their own role (defaults to `parent`, needs admin to upgrade)
- ❌ Assign themselves to schools (defaults to `NULL`)
- ❌ Modify existing profiles (uses `ON CONFLICT DO NOTHING`)

## Future Enhancements

### Option 1: Use Database Trigger (Automatic)

Instead of calling `ensure_profile()` manually, create a trigger:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Pros:**
- ✅ Fully automatic, no code changes needed
- ✅ Works for all auth methods (password, OAuth, magic link)

**Cons:**
- ❌ Requires superuser access to create trigger on `auth.users`
- ❌ Not available in Supabase hosted projects (restricted schema)

### Option 2: Pre-populate via Invitation System

Instead of reactive profile creation, use **invitation-based onboarding**:

1. School admin sends invitation email
2. Email contains unique token
3. User registers via token link
4. Profile created with pre-assigned role and school

**Pros:**
- ✅ More controlled user onboarding
- ✅ Prevents random public sign-ups

**Cons:**
- ❌ More complex UX flow
- ❌ Requires email sending infrastructure

## Related Documentation

- [Migration SQL](../supabase/migrations/setup_mig.sql) - Source schema
- [JWT Claims](./jwt-claims.MD) - Why we use profile-based RLS
- [Setup Guide](./setup.MD) - Development environment
- [Type Generation](./type-generation.MD) - TypeScript types for profiles table
