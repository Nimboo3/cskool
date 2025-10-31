# Privacy Notice — CSkool

Last Updated: October 25, 2025

This Privacy Notice explains how CSkool ("we", "us", "our") collects, uses, and protects information when schools, school staff, students, and parents use the CSkool web and mobile applications.

## 1. Scope

This notice covers information collected for multi-tenant school management services (schools, profiles, students, attendance, marks, homework and related features). We use Supabase as our backend and storage provider.

## 2. Information We Collect

### 2.1 Identity & Profile Data
- Names, email addresses, role (school_admin, teacher, parent, superadmin), and profile metadata.

### 2.2 Student & School Data
- School records, student profiles, admission numbers, class/section, attendance, marks, homework entries and other school-managed data.

### 2.3 Authentication & Technical Data
- IP address, device and browser metadata, cookies and session tokens used to authenticate via Supabase Auth.

### 2.4 Usage Data
- Logs and telemetry necessary for operation, monitoring, and improving the service. We avoid storing PII in logs.

## 3. How We Use Your Information

- Provide and operate the multi-tenant school management service.
- Authenticate users and enforce role-based access control (RLS via Supabase).
- Sync and store student, attendance and marks data for schools.
- Send administrative notifications and security alerts to school admins.
- Aggregate anonymous usage data to improve the product.

## 4. Legal Basis and Data Subject Rights

Where applicable, customers (school admins) and users have rights to access, rectify, or request deletion of their personal data. Export and deletion flows are available to school admins; contact support to request assistance.

## 5. Data Storage and Security

- We use Supabase (Postgres + Storage) to store data. Supabase provides encryption at rest and TLS in transit.
- Service role keys and other secrets are kept out of client code and stored in environment variables.
- We apply Row-Level Security (RLS) so users only access data for their school unless they are a superadmin.

## 6. Data Sharing

We do not sell personal data. We may share data with:
- Third-party service providers (hosting, email, analytics) who process data on our behalf.
- Legal authorities if required by law.

## 7. Cookies and Tracking

We use essential cookies and short-lived session cookies to support authentication. Optional analytics cookies are used only with consent in the web UI.

## 8. Children's Data

Our service processes student data. Schools are responsible for collecting necessary parent/guardian consents. We do not target advertising to children.

## 9. Data Retention

Retention periods follow the project policy in the documentation (attendance summaries, announcements, audit logs). Schools may request exports or deletion of their tenant data.

## 10. Contact

For privacy questions or data requests contact: support@cskool.app

---

For more details about our security practices and GDPR basics, see the project documentation in `/docs`.

