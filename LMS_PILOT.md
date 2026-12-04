# Unified Band pilot LMS foundation

The staging-only foundation adds a read-only GET /api/lms/health endpoint and migrations/0001_lms.sql. No existing student or teacher pages are modified.

1. Bind the dedicated pilot D1 database as DB in the Cloudflare Pages environment serving staging.
2. Apply migrations/0001_lms.sql in that database's SQL console (or via wrangler d1 execute).
3. Redeploy staging, then GET /api/lms/health. Expected response: {"ok":true,"status":"ready","schema":1}.

Only the connectivity check is implemented. No teacher or student login, enrollment, assignment or progress API exists yet. Do not enter actual student data. The planned pilot uses a securely configured teacher secret, random individual revocable student access codes, hashed credentials and expiring HttpOnly Secure SameSite cookies. Server-side authorization must check class ownership and student membership on every request, with abuse protection and CSRF checks. The schema enforces cross-class isolation for progress records; application authorization is still required. Completion is student-reported, not evidence of mastery.

Use fictional accounts until district approval of hosting, student data handling, and retention. Do not commit credentials or real identifiers. Keep production main unchanged until review.
