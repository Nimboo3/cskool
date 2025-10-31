# Copilot Rules for Multi-Tenant School Management MVP

> **Philosophy**: Security-first, but pragmatic for solo developer MVP. Start strict on fundamentals (RLS, auth, secrets), add advanced features post-launch.

---

## High-Level Contract
- **Inputs**: Design requests, code edits, infra/config changes, or documentation.
- **Outputs**: Secure, maintainable code that preserves tenant isolation and privacy.
- **Error modes to avoid**: Breaking tenancy isolation, leaking secrets/PII, or making systems unrecoverable.
- **Success criteria**: Changes work locally, pass basic smoke tests, and don't break existing functionality.

---

## 🔒 Security Fundamentals (Non-Negotiable)

### Tenancy and Data Isolation
- **Every table with tenant data MUST have `tenant_id` (or `school_id`) column**
- **Every table MUST have RLS policies** - deny by default, allow specific roles explicitly
- **Never hard-code tenant IDs** - always get from JWT claims or user context
- **Test RLS manually after adding/modifying tables**:
  ```sql
  -- Test as different roles
  SET request.jwt.claims = '{"user_role": "parent", "school_id": "abc-123"}';
  SELECT * FROM students; -- Should only see students from school abc-123
  ```

### Authentication & Authorization
- **Use Supabase Auth exclusively** - no custom auth
- **JWT validation required** for all Edge Functions and sensitive operations
- **Role hierarchy**:
  - `superadmin` > `school_admin` > `teacher` > `parent`
- **Validate user role + tenant_id on every server-side operation**
- **MFA**: Deferred to post-launch (Month 2-3)

### Secrets Management
- ✅ **DO**: Use environment variables (`.env.local`, never commit `.env`)
- ✅ **DO**: Use Supabase project secrets for Edge Functions
- ❌ **DON'T**: Commit API keys, service role keys, or passwords
- ❌ **DON'T**: Store secrets in React Native code (use secure storage for tokens only)

**Checklist before committing**:
```bash
# Run this to catch secrets
git diff | grep -i "key\|secret\|password\|token"
```

---

## 📱 React Native Client Rules

### Data Storage
- **Only store**: User session (access token + refresh token)
- **Use**: `expo-secure-store` or `react-native-keychain` for tokens
- **Don't store**: Raw passwords, API keys, or large datasets permanently

### API Calls
- **Always validate inputs client-side** (for UX) + server-side (for security)
- **Use timeouts**: 30 seconds for API calls, 60 seconds for uploads
- **Handle offline gracefully**: Queue writes (attendance), cache reads (student lists)

### Security
```typescript
// ✅ GOOD: Validate inputs
const createStudent = async (data: unknown) => {
  const validated = CreateStudentSchema.parse(data) // Throws if invalid
  return await supabase.from('students').insert(validated)
}

// ❌ BAD: No validation
const createStudent = async (data: any) => {
  return await supabase.from('students').insert(data) // SQL injection risk if RLS fails
}
```

---

## 🗄️ Database & API Rules

### Migrations
- **Every migration needs**:
  1. Up migration (new schema)
  2. Down migration (rollback)
  3. RLS policies (if new table or modifying existing)
- **Test locally** before pushing:
  ```bash
  supabase db reset # Test full migration from scratch
  ```
- **Security review required for**:
  - Changes to RLS policies
  - Changes to auth tables/functions
  - Encryption/decryption logic

### SQL Safety
- ✅ **DO**: Use parameterized queries via Supabase client (automatic)
- ✅ **DO**: Use `supabase.from('table').select('*').eq('id', userId)`
- ❌ **DON'T**: Concatenate SQL strings manually
- ❌ **DON'T**: Use `.rpc()` without input validation

```typescript
// ✅ GOOD: Parameterized (Supabase handles this)
await supabase.from('students').select('*').eq('school_id', schoolId)

// ❌ BAD: String concatenation (never do this)
await supabase.rpc('get_students', { 
  query: `SELECT * FROM students WHERE school_id = '${schoolId}'` // SQL injection!
})
```

### File Storage
- **Structure**: `school-data/{school_id}/{category}/{filename}`
- **Access**: Signed URLs with 1-hour expiry
- **No user uploads in MVP** (disabled to save costs)
- **RLS on storage buckets**:
  ```sql
  -- Only allow users to access their school's files
  CREATE POLICY "School files access" ON storage.objects
    FOR SELECT USING (
      bucket_id = 'school-data' AND
      (storage.foldername(name))[1] = auth.jwt()->>'school_id'
    );
  ```

---

## 🔐 Data Protection (MVP Level)

### At Rest
- **Supabase handles database encryption** - no additional action needed
- **Field-level encryption**: Deferred to post-launch (only if required by contracts)

### In Transit
- **TLS everywhere** - Supabase enforces this by default
- **No HTTP endpoints** - all `https://`

### Privacy
- **Minimize PII in logs**:
  ```typescript
  // ✅ GOOD
  console.error('Failed to create student', { school_id: user.school_id, error_code: 'VALIDATION_ERROR' })
  
  // ❌ BAD
  console.error('Failed to create student', { student_name: 'John Doe', email: 'john@example.com' })
  ```
- **Parent consent**: Required before onboarding students (documented in school admin flow)

### Data Retention
- **Attendance**: 30 days raw + monthly summaries (as per roadmap)
- **Announcements**: 1 year
- **Marks/Grades**: Indefinite (small data, needed for reports)
- **Audit logs**: 1 year minimum

### GDPR/Privacy Compliance (Basic)
- **Right to export**: Provide CSV export for school admins
- **Right to deletion**: Edge function to delete all school data (manual trigger by superadmin)
- **Data processing agreement**: Template in `/docs` folder
- **Full GDPR compliance**: Deferred to post-launch if targeting EU schools

---

## 📊 Logging & Monitoring (Lightweight)

### Required Logs
Every Edge Function should log:
```typescript
console.log({
  request_id: crypto.randomUUID(),
  tenant_id: user.school_id,
  user_id: user.id,
  action: 'mark_attendance',
  timestamp: new Date().toISOString(),
  // NO PII here
})
```

### Audit Logs
**Required for**:
- User creation/deletion
- Role changes
- School activation/deactivation
- Bulk data imports/exports
- Subscription changes

**Implementation**: Already in roadmap (`audit_logs` table)

### Monitoring (Start Simple)
- **Week 1-4**: Manual checks via Supabase dashboard
- **Month 2+**: Set up alerts for:
  - Database size > 400 MB
  - Error rate > 5% for any endpoint
  - Failed login attempts > 10 per user per hour

---

## 🧪 Testing Strategy (Pragmatic)

### During Development (You're Here)
- **After each feature**: Manual smoke test
  - Can I sign in as each role?
  - Can I see only my school's data?
  - Does offline sync work?
- **Before pushing**: Run linter + type check
  ```bash
  npm run lint
  npm run type-check
  ```

### Pre-Launch (Week 10-12)
- **RLS Tests** (manual checklist):
  - [ ] Create test users for each role
  - [ ] Verify parent can't see other parents' children
  - [ ] Verify teacher can't mark attendance for other schools
  - [ ] Verify school admin can't see other schools
- **Security Tests**:
  - [ ] Try accessing other school's data via API (should fail)
  - [ ] Try SQL injection in CSV import (should be blocked)
  - [ ] Try uploading large file (should be rejected)

### Post-Launch (Month 2+)
- Add automated tests for critical flows
- Add e2e test with Detox/Appium (optional)

### Test Data
```sql
-- Create test school + users for each environment
INSERT INTO schools (id, name, subdomain) VALUES 
  ('test-school-1', 'Test Elementary', 'test-elem');

-- DO NOT use test data in production!
```

---

## 🚀 CI/CD & Deployments (Solo Dev Workflow)

### Local Development
```bash
# Before committing
npm run lint
npm run type-check
git diff # Review changes
git commit -m "feat: add attendance marking"
```

### Git Workflow
- **Branch naming**: `feature/attendance-marking`, `fix/rls-bug`, `chore/update-deps`
- **Protected branches**: `main` (production), `staging` (optional)
- **Commit messages**: Conventional commits (`feat:`, `fix:`, `chore:`, `security:`)

### Pre-Deployment Checklist
```markdown
- [ ] Lint and type-check pass locally
- [ ] Tested manually in local Supabase project
- [ ] RLS policies reviewed (if DB changes)
- [ ] No secrets in code
- [ ] Migration has rollback plan (if DB changes)
- [ ] README/docs updated (if API changes)
```

### Deployment Process
```bash
# 1. Push database migrations
supabase db push --linked

# 2. Deploy Edge Functions
supabase functions deploy mark-attendance
supabase functions deploy aggregate-attendance

# 3. Deploy frontend (Expo EAS or Vercel)
eas build --platform ios --profile production
vercel deploy --prod

# 4. Smoke test in production
# - Sign in as each role
# - Mark attendance (teacher)
# - View dashboard (parent)
```

### Rollback Plan
- **Database**: Keep last 3 migration backups, manual restore if needed
- **Edge Functions**: Redeploy previous version via Supabase dashboard
- **Frontend**: Revert commit, redeploy

---

## 🛡️ Security Review Triggers

These changes MUST get extra scrutiny (self-review checklist or external review):

1. **Modifying RLS policies** → Test manually as each role
2. **Adding new auth flow** → Verify JWT validation
3. **Changing migration that affects backups** → Test restore
4. **Exposing new API endpoint** → Verify rate limiting
5. **Adding file upload** → Verify size limits + virus scanning (if added)
6. **Changing subscription/billing logic** → Verify quota enforcement

**Self-Review Checklist Template**:
```markdown
## Security Review: [Feature Name]

- [ ] RLS policies added/updated and tested
- [ ] Input validation on client + server
- [ ] No secrets exposed
- [ ] Logs don't contain PII
- [ ] Rate limiting considered
- [ ] Tested as different roles
- [ ] Migration is reversible
```

---

## 📦 Dependencies & Supply Chain

### React Native
- **Pin exact versions** in `package.json` for critical deps:
  ```json
  {
    "dependencies": {
      "@supabase/supabase-js": "2.38.0", // Not ^2.38.0
      "expo": "~49.0.0"
    }
  }
  ```
- **Update cadence**: Monthly for minor versions, immediately for security patches

### Security Scanning
- **MVP**: Manual review of new dependencies before adding
- **Post-launch**: Set up GitHub Dependabot or `npm audit` in CI

---

## 🏗️ Tenant Lifecycle

### Onboarding a School
```typescript
// Edge Function: onboard-school.ts
async function onboardSchool(data: {
  name: string
  subdomain: string
  admin_email: string
  admin_name: string
}) {
  // 1. Create school record
  const school = await supabase.from('schools').insert({
    name: data.name,
    subdomain: data.subdomain,
    subscription_tier: 'free',
    max_students: 1000
  }).select().single()

  // 2. Create storage folder
  await supabase.storage.createBucket(`school-data/${school.id}`)

  // 3. Create admin user
  const { data: user } = await supabaseAdmin.auth.admin.createUser({
    email: data.admin_email,
    user_metadata: { 
      full_name: data.admin_name,
      role: 'school_admin',
      school_id: school.id
    }
  })

  // 4. Create profile
  await supabase.from('profiles').insert({
    id: user.user.id,
    school_id: school.id,
    role: 'school_admin',
    full_name: data.admin_name
  })

  // 5. Send invitation email
  await supabaseAdmin.auth.admin.inviteUserByEmail(data.admin_email)

  return school
}
```

### Offboarding a School (Soft Delete for MVP)
```typescript
// Mark as inactive, export data, then hard delete after 30 days
async function offboardSchool(schoolId: string) {
  // 1. Mark inactive
  await supabase.from('schools').update({ is_active: false }).eq('id', schoolId)

  // 2. Export all data (CSV)
  const exportUrl = await exportSchoolData(schoolId)

  // 3. Schedule hard delete in 30 days
  await supabase.from('scheduled_deletions').insert({
    school_id: schoolId,
    scheduled_for: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  })

  return { exportUrl, message: 'School deactivated. Data will be deleted in 30 days.' }
}
```

---

## 📚 Code Style & Repository Hygiene

### File Organization
```
src/
├── lib/
│   ├── api/          # API service classes
│   ├── auth/         # Auth helpers
│   ├── validation/   # Zod schemas
│   └── utils/        # General utilities
├── components/
│   ├── common/       # Shared components
│   └── features/     # Feature-specific
├── screens/
│   ├── teacher/
│   ├── parent/
│   └── admin/
└── hooks/            # Custom React hooks
```

### Naming Conventions
- **Files**: `kebab-case.ts`
- **Components**: `PascalCase.tsx`
- **Functions**: `camelCase()`
- **Constants**: `SCREAMING_SNAKE_CASE`
- **Database tables**: `snake_case`

### Comments
```typescript
// ✅ GOOD: Explain WHY, not WHAT
// Use bulk upsert to avoid race conditions when multiple teachers mark attendance
await supabase.from('attendance').upsert(records)

// ❌ BAD: Obvious comment
// Insert attendance records
await supabase.from('attendance').insert(records)
```

---

## 🚨 Incident Response (Basic)

### When Something Breaks in Production

1. **Assess impact**:
   - How many schools affected?
   - Is data at risk?
   - Can users still use core features?

2. **Immediate mitigation**:
   - Rollback deployment if recent
   - Disable affected feature if non-critical
   - Scale up resources if performance issue

3. **Communication**:
   - Post status update (in-app banner or email)
   - Set ETA for fix

4. **Fix & deploy**:
   - Create hotfix branch
   - Test thoroughly
   - Deploy with extra monitoring

5. **Post-mortem** (simple doc):
   - What happened?
   - Root cause?
   - How to prevent?

---

## 🎯 Quick Reference Checklist

### Before Every Commit
- [ ] Lint + type-check passes
- [ ] No console.logs with PII
- [ ] No secrets in code
- [ ] Tested manually

### Before Every Deployment
- [ ] RLS policies reviewed (if DB changes)
- [ ] Migration has rollback
- [ ] Tested in staging/local
- [ ] Docs updated

### Monthly Maintenance
- [ ] Check database size (<400 MB)
- [ ] Review error logs
- [ ] Update dependencies
- [ ] Run security audit (`npm audit`)

---

## 📖 Additional Resources

- **Supabase Docs**: https://supabase.com/docs
- **RLS Examples**: https://supabase.com/docs/guides/auth/row-level-security
- **React Native Security**: https://reactnative.dev/docs/security
- **OWASP Mobile Top 10**: https://owasp.org/www-project-mobile-top-10/

---

## Evolution Plan

### MVP (Now)
- Focus on fundamentals: RLS, auth, basic logging
- Manual testing, simple deployment
- 2-5 schools, monitoring via Supabase dashboard

### Post-Launch (Month 2-3)
- Add: MFA, automated e2e tests, advanced monitoring
- Formalize: Incident response, on-call rotation (if team grows)

### Scale Phase (Month 6+)
- Add: Field-level encryption, automated secrets rotation
- Formalize: Security audits, penetration testing
- Migrate: To paid tier or custom infrastructure

---

**Last Updated**: Based on 12-week MVP roadmap  
**Review Cadence**: Update after each major milestone