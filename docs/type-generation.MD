# Database Type Generation

## Overview

This document explains how the TypeScript `Database` types were generated for both the Next.js and Expo apps based on the production migration SQL.

## Why Manual Generation?

The `npx supabase gen types` command was unavailable/canceled, so we manually created the TypeScript types based on the migration schema in `supabase/migrations/setup_mig.sql`.

## Type Structure

The generated `Database` type includes:

### Tables

#### `profiles`
- **Row**: User profile data with role and school affiliation
- **Insert**: Same as Row but with optional fields (except `id`)
- **Update**: All fields optional (except primary key)
- **Relationships**: Foreign key to `schools` table

```typescript
profiles: {
  Row: {
    id: string                    // UUID, refs auth.users
    full_name: string | null      // User's full name
    role: 'superadmin' | 'school_admin' | 'teacher' | 'parent'
    school_id: string | null      // UUID, refs schools.id
    created_at: string            // Timestamp
    updated_at: string            // Timestamp
  }
}
```

#### `schools`
- **Row**: School/tenant data
- **Insert**: Same as Row but `id` optional (auto-generated)
- **Update**: All fields optional
- **Relationships**: None (top-level entity)

```typescript
schools: {
  Row: {
    id: string                    // UUID, primary key
    name: string                  // School name
    subdomain: string | null      // Optional subdomain for multi-tenancy
    is_active: boolean            // Active status
    created_at: string            // Timestamp
    updated_at: string            // Timestamp
  }
}
```

#### `todo_list`
- Kept from original Expo template for compatibility
- Template demo table, not used in production multi-tenant logic

### Functions

#### `ensure_profile()`
- **Args**: None (uses `auth.uid()`)
- **Returns**: Profile row object
- **Purpose**: Creates or returns existing profile for authenticated user

#### `is_superadmin()`
- **Args**: None (uses `auth.uid()`)
- **Returns**: `boolean`
- **Purpose**: Check if current user has superadmin role

#### `current_school_id()`
- **Args**: None (uses `auth.uid()`)
- **Returns**: `string` (UUID)
- **Purpose**: Get the school_id for current user

### Enums

#### `user_role`
- Values: `'superadmin' | 'school_admin' | 'teacher' | 'parent'`
- Used in profiles.role column
- Enforces role hierarchy at database level

## Files Updated

1. **Next.js**: `nextjs/src/lib/types.ts`
   - Replaced entire file with updated Database type
   - Includes all helper type utilities (Tables, TablesInsert, TablesUpdate, Enums, CompositeTypes)

2. **Expo**: `supabase-expo-template/lib/types.ts`
   - Updated public schema section
   - Added profiles, schools tables
   - Added RLS helper functions
   - Added user_role enum
   - Kept todo_list for template compatibility

## Type Safety Benefits

- **Compile-time validation**: `.from('profiles')` and `.from('schools')` now type-check correctly
- **Query building**: `.select('full_name, role, school_id')` validates column names
- **Function calls**: `.rpc('ensure_profile')` knows return type
- **Enum safety**: `role: 'superadmin'` validates against user_role enum

## Verification

After updating types:
- ✅ No TypeScript errors in `supabase-expo-template/components/WhoAmI.tsx`
- ✅ No TypeScript errors in `nextjs/src/components/WhoAmI.tsx`
- ✅ Supabase client methods properly typed for both apps

## Future Type Regeneration

When database schema changes:

### Option 1: CLI (if available)
```bash
npx supabase gen types typescript --project-id ibuabjwbiwwgymfffacw > types.ts
```

### Option 2: Manual Update (if CLI unavailable)
1. Review new migration SQL
2. Extract table structure (columns, types, relationships)
3. Update `public.Tables` section with new/modified tables
4. Update `public.Functions` if new RPC functions added
5. Update `public.Enums` if new enum types added
6. Copy updated types to both apps

## Schema Mapping Reference

| SQL Type | TypeScript Type |
|----------|----------------|
| `uuid` | `string` |
| `text` | `string` |
| `boolean` | `boolean` |
| `timestamp with time zone` | `string` (ISO 8601) |
| `enum` | Union of string literals |
| `integer` | `number` |

## Related Documentation

- [Migration SQL](../supabase/migrations/setup_mig.sql) - Source of truth for schema
- [JWT Claims](./jwt-claims.MD) - Why we use profile-based RLS instead of JWT claims
- [Setup Guide](./setup.MD) - Development environment setup
