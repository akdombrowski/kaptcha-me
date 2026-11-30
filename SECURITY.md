# Security and data storage

## Current design

Kaptcha Me is a bot-challenge demo, not an authentication system. It does not
collect credentials or create user accounts.

Challenge answers are HMACed and stored in Redis under an opaque random session
ID. Each record expires after five minutes and is atomically deleted on the
first verification attempt. The browser receives the option IDs but never the
correct answer. The session ID is kept in an HttpOnly, SameSite=Strict cookie.

## Deployment variables

Copy `.env.example` and configure its values in the hosting environment. Use a
new, random `CHALLENGE_SECRET` of at least 32 characters. Do not reuse a database
password, API token, or an old Supabase key.

## Supabase retirement

No database migration is required for the current feature. The former
`challenge` table only held temporary CAPTCHA state, so importing it would
preserve expired secrets without preserving useful application data. The app
now uses the existing Upstash Redis integration and no longer depends on
Supabase.

Remove the old Supabase variables from Vercel after deploying this version. If
any old service-role key was ever shared, logged, or committed elsewhere, revoke
it in the old Supabase project if access is recovered. Also remove obsolete
Postgres variables if no other service uses them.

## Remaining production work

- The app limits challenge creation to 10 requests and verification to 20
  requests per client IP per 60 seconds on Vercel. Requests without a trusted IP
  share a bucket. Edge rate limits can block floods before they reach Redis.
- If this challenge gates a real resource, issue a separate short-lived,
  audience-bound proof after success and validate it at that resource. A UI
  success message is not an authorization boundary.
- Run dependency updates and security review regularly.

Report suspected vulnerabilities privately to the repository owner.
