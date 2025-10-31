# GitHub Copilot Context: Multi-Tenant School Management System

## Project Overview

We are adapting the `supabase-nextjs-template` to build a **multi-tenant school management application**. The original template is user-centric (single-tenant SaaS). We are converting it to **school-centric multi-tenancy** with strict tenant isolation.

### Key Differences from Template
| Template (Original) | School App (Target) |
|---------------------|---------------------|
| User as primary entity | School as primary entity |
| User-level RLS | Tenant-level RLS (school_id) |
| Single user roles | 4 roles: superadmin, school_admin, teacher, parent |
| File storage per user | File storage per school |
| Task management demo | Student attendance, marks, homework |

---

## Architecture Principles

### Multi-Tenancy Model
- **Tenant**: A school (identified by `school_id`)
- **Isolation**: Every table with tenant data MUST have `school_id` column
- **RLS**: All policies MUST filter by `school_id` from JWT claims
- **Hierarchy**: `superadmin` → `school_admin` → `teacher` → `parent`

### Data Model Core Entities
```
schools (tenant)
  ↓
profiles (users with roles)
  ↓
students ← attendance, marks, homework
  ↓
student_parents (many-to-many)
```

### Role Definitions
1. **superadmin**: Manages all schools, subscriptions (no school_id)
2. **school_admin**: Manages one school (has school_id)
3. **teacher**: Manages assigned classes within a school
4. **parent**: Views their children's data only

---

## Database Schema Changes

### Core Tables to Add (replace template's task/file demos)

#### 1. Schools Table (Tenant)
```sql
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subdomain TEXT UNIQUE,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'basic', 'premium')),
  max_students INTEGER DEFAULT 1000,
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. Modify Existing Profiles Table
**ADD** these columns to existing `profiles` table:
```sql
ALTER TABLE profiles ADD COLUMN school_id UUID REFERENCES schools(id);
ALTER TABLE profiles ADD COLUMN role TEXT NOT NULL DEFAULT 'parent' 
  CHECK (role IN ('superadmin', 'school_admin', 'teacher', 'parent'));
```

**REMOVE** template-specific columns (if any): `subscription_status`, `stripe_customer_id`

#### 3. Students Table
```sql
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  admission_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  current_class TEXT NOT NULL,
  section TEXT,
  roll_number TEXT,
  emergency_contact TEXT,
  emergency_phone TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(school_id, admission_number)
);

CREATE INDEX idx_students_school ON students(school_id, is_active);
```

#### 4. Student-Parent Relationship
```sql
CREATE TABLE student_parents (
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  relationship TEXT CHECK (relationship IN ('father', 'mother', 'guardian')),
  is_primary BOOLEAN DEFAULT false,
  PRIMARY KEY (student_id, parent_id)
);
```

#### 5. Teacher-Class Assignments
```sql
CREATE TABLE teacher_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  section TEXT,
  subject TEXT,
  is_class_teacher BOOLEAN DEFAULT false,
  academic_year TEXT NOT NULL DEFAULT '2024-25',
  UNIQUE(school_id, teacher_id, class_name, section, subject, academic_year)
);
```

#### 6. Attendance (Core Feature)
```sql
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'half_day')),
  marked_by UUID REFERENCES profiles(id),
  marked_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  UNIQUE(student_id, date)
);

CREATE INDEX idx_attendance_student_date ON attendance(student_id, date DESC);
CREATE INDEX idx_attendance_school_date ON attendance(school_id, date DESC);
```

#### 7. Attendance Summary (Cost Optimization)
```sql
CREATE TABLE attendance_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  month DATE NOT NULL, -- First day of month
  total_present INTEGER DEFAULT 0,
  total_absent INTEGER DEFAULT 0,
  total_late INTEGER DEFAULT 0,
  total_half_day INTEGER DEFAULT 0,
  working_days INTEGER DEFAULT 0,
  UNIQUE(student_id, month)
);
```

#### 8. Homework
```sql
CREATE TABLE homework (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES profiles(id),
  class_name TEXT NOT NULL,
  section TEXT,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_homework_class_due ON homework(school_id, class_name, section, due_date DESC);
```

#### 9. Marks/Grades
```sql
CREATE TABLE marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  exam_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  marks_obtained NUMERIC(5,2) NOT NULL,
  marks_total NUMERIC(5,2) NOT NULL,
  grade TEXT,
  remarks TEXT,
  exam_date DATE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, exam_name, subject)
);

CREATE INDEX idx_marks_student ON marks(student_id, exam_name);
```

#### 10. Announcements
```sql
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  created_by UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  target_audience JSONB NOT NULL, -- {"classes": ["10A"], "roles": ["parent"]}
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_announcements_school_published ON announcements(school_id, is_published, published_at DESC);
```

#### 11. Audit Logs
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  school_id UUID REFERENCES schools(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_school_created ON audit_logs(school_id, created_at DESC);
```

---

## RLS Policies (Critical)

### JWT Custom Claims Setup
**ADD** this function to set custom claims on sign-in:
```sql
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  claims jsonb;
  user_role text;
  user_school_id uuid;
BEGIN
  SELECT role, school_id INTO user_role, user_school_id
  FROM public.profiles
  WHERE id = (event->>'user_id')::uuid;

  claims := event->'claims';
  claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  
  IF user_school_id IS NOT NULL THEN
    claims := jsonb_set(claims, '{school_id}', to_jsonb(user_school_id));
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Register the hook
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT SELECT ON TABLE public.profiles TO supabase_auth_admin;
```

### RLS Policy Patterns

#### Superadmin: Full Access
```sql
CREATE POLICY "Superadmin full access" ON schools
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'superadmin'
    )
  );
```

#### School Admin: Own School Only
```sql
CREATE POLICY "School admin access own school" ON students
  FOR ALL USING (
    school_id IN (
      SELECT school_id FROM profiles 
      WHERE id = auth.uid() 
      AND role = 'school_admin'
    )
  );
```

#### Teachers: Assigned Classes Only
```sql
CREATE POLICY "Teachers see own classes" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM teacher_classes tc
      WHERE tc.teacher_id = auth.uid()
      AND tc.class_name = students.current_class
      AND tc.section = students.section
      AND tc.school_id = students.school_id
    )
  );

CREATE POLICY "Teachers mark attendance for assigned classes" ON attendance
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM teacher_classes tc
      JOIN students s ON s.id = attendance.student_id
      WHERE tc.teacher_id = auth.uid()
      AND tc.class_name = s.current_class
      AND tc.section = s.section
      AND tc.school_id = attendance.school_id
    )
  );
```

#### Parents: Own Children Only
```sql
CREATE POLICY "Parents see own children" ON students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student_parents sp
      WHERE sp.parent_id = auth.uid()
      AND sp.student_id = students.id
    )
  );

CREATE POLICY "Parents view attendance of their children" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM student_parents sp
      WHERE sp.parent_id = auth.uid()
      AND sp.student_id = attendance.student_id
    )
  );
```

---

## File Structure Modifications

### Directory Structure (Based on Template)
```
nextjs/
├── app/
│   ├── (auth)/              # Keep from template
│   ├── (dashboard)/         # MODIFY: Split by role
│   │   ├── superadmin/      # NEW: Superadmin pages
│   │   ├── school-admin/    # NEW: School admin pages
│   │   ├── teacher/         # NEW: Teacher pages
│   │   └── parent/          # NEW: Parent pages
│   ├── api/                 # Keep, add new routes
│   │   ├── attendance/      # NEW
│   │   ├── students/        # NEW
│   │   └── marks/           # NEW
│   └── layout.tsx           # MODIFY: Add role-based routing
├── components/
│   ├── ui/                  # Keep from template (shadcn)
│   ├── auth/                # Keep from template
│   ├── attendance/          # NEW
│   ├── students/            # NEW
│   └── dashboard/           # MODIFY
├── lib/
│   ├── supabase/
│   │   ├── client.ts        # Keep from template
│   │   ├── server.ts        # Keep from template
│   │   └── middleware.ts    # MODIFY: Add role checking
│   ├── api/                 # NEW: API service classes
│   │   ├── attendance.ts
│   │   ├── students.ts
│   │   └── marks.ts
│   ├── validation/          # NEW: Zod schemas
│   └── utils/               # Keep from template
└── types/                   # MODIFY: Add school types
    └── database.types.ts    # Generate from Supabase
```

### Remove from Template (Not Needed)
- `app/(dashboard)/tasks/` → Replace with school features
- `app/(dashboard)/files/` → Not needed for MVP (no file uploads)
- Any Stripe/payment integration → Use simple subscription tier in DB

---

## Code Patterns & Conventions

### 1. Server Actions (Next.js 15 Server Actions)
**Pattern**: All mutations via server actions, queries via Supabase client

```typescript
// app/(dashboard)/teacher/actions.ts
'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const AttendanceSchema = z.object({
  class_name: z.string(),
  section: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  attendance_records: z.array(
    z.object({
      student_id: z.string().uuid(),
      status: z.enum(['present', 'absent', 'late', 'half_day'])
    })
  )
})

export async function markAttendance(formData: FormData) {
  const supabase = await createServerClient()
  
  // Get user from session
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { error: 'Unauthorized' }
  }

  // Get school_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('school_id, role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'teacher') {
    return { error: 'Insufficient permissions' }
  }

  // Parse and validate
  const rawData = {
    class_name: formData.get('class_name'),
    section: formData.get('section'),
    date: formData.get('date'),
    attendance_records: JSON.parse(formData.get('records') as string)
  }

  const validated = AttendanceSchema.parse(rawData)

  // Prepare records
  const records = validated.attendance_records.map(r => ({
    school_id: profile.school_id,
    student_id: r.student_id,
    date: validated.date,
    status: r.status,
    marked_by: user.id
  }))

  // Bulk upsert
  const { error } = await supabase
    .from('attendance')
    .upsert(records, { onConflict: 'student_id,date' })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/teacher/attendance')
  return { success: true }
}
```

### 2. Client Components with useQuery Pattern
```typescript
// components/attendance/attendance-list.tsx
'use client'

import { useQuery } from '@tanstack/react-query'
import { createBrowserClient } from '@/lib/supabase/client'

export function AttendanceList({ studentId }: { studentId: string }) {
  const supabase = createBrowserClient()

  const { data: attendance, isLoading } = useQuery({
    queryKey: ['attendance', studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('date, status, marked_by, marked_at')
        .eq('student_id', studentId)
        .gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .order('date', { ascending: false })

      if (error) throw error
      return data
    },
    staleTime: 60000 // 1 minute
  })

  if (isLoading) return <div>Loading...</div>

  return (
    <div className="space-y-2">
      {attendance?.map(record => (
        <div key={record.date} className="flex justify-between p-2 border rounded">
          <span>{new Date(record.date).toLocaleDateString()}</span>
          <span className={getStatusColor(record.status)}>
            {record.status}
          </span>
        </div>
      ))}
    </div>
  )
}

function getStatusColor(status: string) {
  switch (status) {
    case 'present': return 'text-green-600'
    case 'absent': return 'text-red-600'
    case 'late': return 'text-yellow-600'
    default: return 'text-gray-600'
  }
}
```

### 3. Middleware for Role-Based Routing
```typescript
// lib/supabase/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: any) {
          response.cookies.set({ name, value: '', ...options })
        }
      }
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Role-based redirects
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const path = request.nextUrl.pathname

    // Redirect to correct dashboard based on role
    if (path === '/dashboard') {
      const roleDashboards = {
        superadmin: '/superadmin/schools',
        school_admin: '/school-admin/dashboard',
        teacher: '/teacher/classes',
        parent: '/parent/children'
      }
      return NextResponse.redirect(new URL(roleDashboards[profile?.role] || '/dashboard', request.url))
    }

    // Prevent access to other role dashboards
    if (path.startsWith('/superadmin') && profile?.role !== 'superadmin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    // ... similar checks for other roles
  }

  return response
}
```

### Type Generation

✅ **Database types have been manually generated** from the migration SQL and are ready to use.

#### Automatic Generation (Preferred when available)
```bash
# Generate types from Supabase production project
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > nextjs/src/lib/types.ts

# Copy to Expo app
cp nextjs/src/lib/types.ts supabase-expo-template/lib/types.ts
```

#### Manual Generation (Current approach)
If the CLI is unavailable, types can be manually created from `supabase/migrations/setup_mig.sql`:
- See [Type Generation Guide](./type-generation.MD) for the complete process
- Current types include: `profiles`, `schools`, `todo_list` tables
- RLS helper functions: `ensure_profile()`, `is_superadmin()`, `current_school_id()`
- Enum types: `user_role`

```typescript
// types/index.ts
import { Database } from './database.types'

export type School = Database['public']['Tables']['schools']['Row']
export type Student = Database['public']['Tables']['students']['Row']
export type Attendance = Database['public']['Tables']['attendance']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']

export type Role = 'superadmin' | 'school_admin' | 'teacher' | 'parent'
```

---

## Supabase Edge Functions (Keep Minimal)

### Only Use Edge Functions For:
1. **Attendance Aggregation** (cron job)
2. **User Invitation** (send emails)
3. **Bulk CSV Import** (heavy processing)

**Don't use** for regular CRUD - use Next.js server actions instead.

### Example: Attendance Aggregation
```typescript
// supabase/functions/aggregate-attendance/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from '@supabase/supabase-js'

serve(async (req) => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - 30)
  const cutoffStr = cutoffDate.toISOString().split('T')[0]

  // Aggregate old attendance
  const { error: aggError } = await supabaseAdmin.rpc('aggregate_old_attendance', {
    cutoff_date: cutoffStr
  })

  if (aggError) {
    return new Response(JSON.stringify({ error: aggError.message }), { status: 500 })
  }

  // Delete aggregated records
  const { error: deleteError } = await supabaseAdmin
    .from('attendance')
    .delete()
    .lt('date', cutoffStr)

  if (deleteError) {
    return new Response(JSON.stringify({ error: deleteError.message }), { status: 500 })
  }

  return new Response(JSON.stringify({ success: true, cutoffDate: cutoffStr }), { status: 200 })
})
```

---

## Environment Variables

### Add to `.env.local`
```env
# Existing from template
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
PRIVATE_SUPABASE_SERVICE_KEY=xxx

# New for school app
NEXT_PUBLIC_APP_NAME="School Management System"
NEXT_PUBLIC_DEFAULT_SCHOOL_LOGO="/images/default-school.png"
```

---

## Migration Strategy

### Phase 1: Database Setup
1. Run template migrations first
2. Add school tables via new migration
3. Modify profiles table
4. Add RLS policies
5. Test with seed data

### Phase 2: Frontend Conversion
1. Keep auth pages as-is
2. Replace task/file demos with school features
3. Add role-based routing
4. Update navigation based on role

### Phase 3: Testing
1. Create test school + users for each role
2. Verify RLS policies manually
3. Test offline sync (if adding React Native later)

---

## Critical Security Checklist

When Copilot generates code, verify:
- [ ] Every query includes `school_id` filter (except superadmin)
- [ ] RLS policies exist for new tables
- [ ] Server actions validate user role before mutations
- [ ] No secrets in client code
- [ ] Input validation with Zod schemas
- [ ] Error messages don't leak sensitive info

---

## Common Copilot Prompts

### For Copilot Chat:
```
"Create a server action to fetch all students for the logged-in teacher's assigned classes, respecting RLS policies"

"Generate a React component for marking bulk attendance with optimistic updates"

"Write an RLS policy that allows parents to see only their children's marks"

"Create a Zod schema for validating homework creation form"

"Generate a Next.js API route to export attendance CSV for a school admin"
```

### For Inline Completions:
Start typing:
```typescript
// Fetch students for current school with RLS
const { data: students } = await supabase
  .from('students')
  // Copilot will suggest: .select('*').eq('school_id', schoolId).order('full_name')
```

---

## Testing Data Seeds

### Create Test School
```sql
-- Insert test school
INSERT INTO schools (id, name, subdomain, subscription_tier)
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Test Elementary School', 'test-elem', 'free');

-- Create school admin
-- (Do via Supabase Auth UI, then update profile)
UPDATE profiles SET 
  school_id = '550e8400-e29b-41d4-a716-446655440000',
  role = 'school_admin'
WHERE id = 'YOUR_USER_ID';

-- Insert test students
INSERT INTO students (school_id, admission_number, full_name, current_class, section, gender)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440000', 'STD001', 'John Doe', '10', 'A', 'male'),
  ('550e8400-e29b-41d4-a716-446655440000', 'STD002', 'Jane Smith', '10', 'A', 'female');
```

---

## Performance Considerations

### Indexing Strategy
All indexes are already defined in schema above. Key indexes:
- `idx_students_school` - Fast school-wide queries
- `idx_attendance_student_date` - Fast student attendance lookup
- `idx_attendance_school_date` - Fast date range queries

### Query Optimization
```typescript
// ❌ BAD: N+1 query
for (const student of students) {
  const attendance = await supabase.from('attendance').select('*').eq('student_id', student.id)
}

// ✅ GOOD: Single query with join
const studentsWithAttendance = await supabase
  .from('students')
  .select(`
    *,
    attendance!inner(date, status)
  `)
  .in('id', studentIds)
  .gte('attendance.date', fromDate)
```

### Caching
Use React Query's `staleTime` for data that doesn't change often:
```typescript
useQuery({
  queryKey: ['students', schoolId],
  queryFn: fetchStudents,
  staleTime: 5 * 60 * 1000 // 5 minutes for student list
})
```

---

## Deployment Checklist

Before deploying:
- [ ] Run `supabase db push --linked` to apply migrations
- [ ] Run `npx supabase gen types typescript` to update types
- [ ] Verify RLS policies in Supabase dashboard
- [ ] Test as each role (superadmin, school_admin, teacher, parent)
- [ ] Check database size in Supabase dashboard
- [ ] Update site_url in `supabase/config.toml`
- [ ] Set environment variables in Vercel
- [ ] Enable custom domain (if applicable)

---

## Resources

- Template Docs: https://github.com/Razikus/supabase-nextjs-template
- Supabase RLS Guide: https://supabase.com/docs/guides/auth/row-level-security
- Next.js 15 Docs: https://nextjs.org/docs
- shadcn/ui: https://ui.shadcn.com/
 - Custom JWT Claims (why/when/how): ./jwt-claims.MD

---

**Last Updated**: Based on 12-week MVP roadmap
**Template Version**: supabase-nextjs-template (Next.js 15 + Supabase)
**Target**: Multi-tenant school management system with 4 roles

---

## Local Quickstart (Web + Mobile)

Use this to get a working dev loop without database schema changes yet.

1) Supabase (optional, for auth during dev)
- Install Supabase CLI and Docker
- In a terminal:
  - Run task "Supabase: start (Docker)" or:
    - supabase start

2) Configure environment
- Copy nextjs/.env.example to nextjs/.env.local and set:
  - NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
- Copy supabase-expo-template/.env.example to supabase-expo-template/.env and set:
  - EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY

3) Start web
- Run VS Code task "Web: dev (Next.js)" or from nextjs folder: npm run dev
- Visit http://localhost:3000/app; you’ll be redirected to role dashboards once logged in

4) Start mobile
- Put your Supabase anon details in `supabase-expo-template/.env` (gitignored):
  - EXPO_PUBLIC_SUPABASE_URL=...
  - EXPO_PUBLIC_SUPABASE_ANON_KEY=...
- app.config.ts will inject these into `extra` at build, keeping keys out of git.
- Run task "Mobile: dev (Expo)" or from supabase-expo-template: npm start
- In Expo Dev Tools, run on web/Android/iOS simulator

Notes
- Role dashboards are scaffolded at /app/(superadmin|school-admin|teacher|parent)
- Middleware redirects /app to the user's role dashboard after login
- **Profiles are auto-created** on login/register via `ensure_profile()` RPC call
- New users default to `role='parent'`, `school_id=NULL` until promoted by admin
- See [Profile Creation Guide](./profile-creation.MD) for details
- Supabase anon key is safe to ship in clients; never embed service role keys in apps.