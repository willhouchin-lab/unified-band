# Unified Band pilot LMS foundation

The staging-only foundation adds a read-only GET /api/lms/health endpoint and migrations/0001_lms.sql. No existing student or teacher pages are modified.

1. Bind the dedicated pilot D1 database as DB in the Cloudflare Pages environment serving staging.
2. Apply migrations/0001_lms.sql in that database's SQL console (or via wrangler d1 execute).
3. Redeploy staging, then GET /api/lms/health. Expected response: {"ok":true,"status":"ready","schema":1}.

The connectivity check, teacher login, classroom creation, student enrollment and lesson assignment creation are implemented. Student login and remote progress reporting are not yet implemented. Do not enter actual student data. Students receive a globally unique two-character ID (A1 through Z0, 260 total) and a random four-digit PIN, including leading zeroes. PINs are stored as a keyed HMAC using the teacher secret with a student-specific domain and ID; rotating the teacher secret requires resetting student PINs. Resetting an old long student code upgrades its alias without losing progress. Revoked IDs are not reused. Before enabling student login, implement persistent server-side rate limits per ID and source, generic credential errors and expiring HttpOnly Secure SameSite cookies. Short PINs are for supervised pilot use, not a substitute for district-approved authentication. Server-side authorization must check class ownership and student membership on every request, with abuse protection and CSRF checks. The schema enforces cross-class isolation for progress records; application authorization is still required. Completion is student-reported, not evidence of mastery.

Use fictional accounts until district approval of hosting, student data handling, and retention. Do not commit credentials or real identifiers. Keep production main unchanged until review.

## Student sign-in milestone
Apply migrations/0002_login_limits.sql to the dedicated D1 pilot database before testing. Student login, instrument selection and assignment retrieval are now implemented at /v03/student-classroom.html. Login is limited to 5 valid-format attempts per ID, 60 per source, 180 globally per 10-minute fixed window; source identifiers are keyed hashes and stale buckets are purged on accepted attempts. These limits can temporarily deny access and are not a complete security assessment. Use fictional accounts only. Lesson launch works independently of remote progress; completion synchronization and existing dashboard integration remain pending. The original student dashboard and lesson files are unchanged.
