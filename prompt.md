You are a senior production full-stack engineer, DevOps engineer, Supabase/PostgreSQL specialist, and Vercel serverless specialist.

I have an existing production project called **SathiSarthi**, which I am rebranding to **SathiSarthi — Apni Vibe. Apne Log.**

Repository:
https://github.com/lilmamatheclown/sathisarthi

Production URL:
https://sathisarthi.vercel.app/

CRITICAL CURRENT PROBLEM:

The production backend is broken.

This endpoint currently returns HTTP 500:

https://sathisarthi.vercel.app/api/health

The application also shows backend/database failures such as:

"Request failed (500)"

The first-run admin setup cannot claim the administrator account.

I need you to FIX THE EXISTING PROJECT, not redesign it and not replace the architecture unnecessarily.

==================================================
1. FIRST: DEEP INSPECTION
==================================================

Before changing anything, inspect the entire repository.

Read and understand:

- package.json
- package-lock.json
- vite.config.*
- vercel.json
- tsconfig files
- src/
- server/
- api/
- supabase/
- all SQL migrations
- authentication code
- database/store code
- API routing
- environment-variable access
- admin authentication
- session handling
- frontend API client
- deployment configuration

Search the entire repository for:

- SUPABASE_URL
- SUPABASE_PUBLISHABLE_KEY
- SUPABASE_ANON_KEY
- SUPABASE_SECRET_KEY
- SUPABASE_SERVICE_ROLE_KEY
- SUPABASE_JWT_SECRET
- DATABASE_URL
- POSTGRES_URL
- SESSION_SECRET
- ADMIN_PASSCODE
- VERCEL
- process.env
- import.meta.env
- /api/
- sqlite
- better-sqlite3
- supabase-js

Do not assume the cause.

Trace the actual execution path for:

GET /api/health

Then trace:

Admin setup page
→ frontend API request
→ Vercel API function
→ backend
→ database layer
→ Supabase
→ SQL query
→ response

Identify the EXACT line/function causing HTTP 500.

==================================================
2. DO NOT HIDE OR MASK THE ERROR
==================================================

Do not fix the problem by:

- returning fake 200 responses
- disabling authentication
- bypassing database checks
- disabling RLS
- hardcoding admin credentials
- exposing Supabase secret keys
- falling back silently to SQLite in production
- deleting database tables
- deleting users
- disabling security checks

The health endpoint must report the real production state.

==================================================
3. PRODUCTION DATABASE ARCHITECTURE
==================================================

Production MUST use:

Supabase PostgreSQL

The production Vercel application must NOT silently fall back to:

- SQLite
- /tmp
- local files
- in-memory database

SQLite may remain available for local development if it is useful, but production must fail clearly if Supabase configuration is missing.

Implement explicit environment validation.

If required production Supabase variables are missing, return a controlled diagnostic response rather than crashing with an unhandled exception.

Do not expose secret values.

==================================================
4. SUPABASE CONNECTION
==================================================

Verify which environment-variable names the EXISTING source code actually expects.

Then make the backend consistently use the correct variables.

The production server should support the current Supabase API-key model, including:

SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY

If the existing code intentionally supports legacy names such as:

SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

keep backward compatibility where safe, but prefer the current secret/publishable key naming.

Server-side code must use the secret key only on the server.

NEVER expose SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY through Vite client code.

Use Supabase server clients with session persistence disabled where appropriate.

==================================================
5. HEALTH ENDPOINT
==================================================

Repair:

GET /api/health

It must always return valid JSON.

Healthy example:

{
  "status": "ok",
  "database": "supabase-postgres",
  "supabaseReachable": true,
  "schemaReady": true,
  "sessionSecretConfigured": true,
  "timestamp": "..."
}

Do NOT expose:

- Supabase URLs containing credentials
- secret keys
- service-role keys
- passwords
- session secrets
- private user information

If something is broken, return a useful diagnostic response such as HTTP 503 instead of an unexplained HTTP 500.

Example:

{
  "status": "error",
  "database": "supabase-postgres",
  "supabaseReachable": false,
  "errorCode": "SUPABASE_CONFIGURATION_ERROR",
  "message": "Required server database configuration is missing",
  "timestamp": "..."
}

Never return raw stack traces to public users.

Log the detailed error server-side.

==================================================
6. SUPABASE DATABASE SCHEMA
==================================================

Inspect all migrations in:

supabase/migrations/

Verify that the production Supabase project contains all required schema objects.

Pay particular attention to:

0001_initial_schema.sql
0002_production_full_schema_and_auth.sql
0003_admin_control_center.sql

Determine:

- which migrations are already applied
- which tables are required
- which columns are required
- which indexes are required
- which constraints are required
- which RLS policies are required
- which functions/triggers are required

DO NOT blindly rerun destructive migrations.

If migrations are missing, create a safe migration or provide the exact SQL required.

Never drop production data.

==================================================
7. ADMIN AUTHENTICATION
==================================================

Fix the complete admin authentication flow:

First-run admin setup
→ admin password creation
→ secure password hashing
→ admin credential storage
→ session creation
→ session validation
→ admin dashboard access

The application currently uses scrypt/password hashing and admin credential/session storage.

Preserve the existing security model where it is sound.

Fix it rather than replacing it unnecessarily.

ADMIN_PASSCODE behavior must be clear:

If ADMIN_PASSCODE is configured:
- first-run claim should not incorrectly appear as available
- the correct admin setup/authentication flow should be used

If ADMIN_PASSCODE is intentionally absent:
- first-run admin claiming must work securely
- only the intended first-run account should be able to claim ownership
- after successful claim, the setup path must close

Do not create a permanent public admin-registration endpoint.

==================================================
8. SESSION SECRET
==================================================

Inspect SESSION_SECRET handling.

Production MUST use a stable Vercel environment variable.

Do not generate a new random session secret every serverless invocation.

If SESSION_SECRET is missing in production:

- report it clearly in the health diagnostics
- do not silently create a new secret
- provide an actionable server-side configuration error

Use a cryptographically strong production secret.

==================================================
9. VERCEL SERVERLESS COMPATIBILITY
==================================================

Make sure the Express/API implementation works correctly on Vercel serverless functions.

Verify:

- API entry point
- Vercel routing
- Express initialization
- request/response lifecycle
- async error handling
- exported handler
- Node runtime
- filesystem assumptions
- SQLite assumptions
- connection reuse
- cold starts

Do not rely on a persistent local filesystem.

Do not start a long-running Express server using app.listen() inside the Vercel serverless handler.

Use the correct Vercel function export architecture.

Every API request must eventually return an HTTP response.

Unhandled exceptions must be caught and logged safely.

==================================================
10. ERROR HANDLING
==================================================

Create a central API error-handling layer.

Unexpected errors should produce:

HTTP 500

with a safe JSON response:

{
  "error": "Internal server error",
  "requestId": "..."
}

The detailed error should be logged server-side.

Expected configuration/database errors should produce meaningful 4xx/5xx responses rather than generic crashes.

Add a request ID to server logs where practical.

==================================================
11. DATABASE ACCESS
==================================================

Inspect every database operation used by:

- health
- authentication
- admin setup
- users
- profiles
- companions
- bookings
- messages
- reviews
- notifications
- support
- moderation

Make sure queries use the correct Supabase schema and columns.

Check for:

- missing tables
- wrong table names
- wrong column names
- incorrect data types
- invalid UUID handling
- null handling
- incorrect RLS assumptions
- unauthorized service calls
- incorrect Supabase response handling

Never ignore Supabase errors.

Bad:

const { data } = await supabase.from(...)

Good:

const { data, error } = await supabase.from(...)

if (error) {
  throw error;
}

==================================================
12. RLS AND SERVER ACCESS
==================================================

Do not disable Row Level Security just to make the application work.

Determine which operations are:

- public
- authenticated user
- companion
- admin
- server-only

Use the server secret only for operations that legitimately require privileged access.

Browser/client operations must use the public/publishable key and appropriate RLS policies.

Server-side privileged operations must remain server-only.

==================================================
13. FRONTEND API CLIENT
==================================================

Inspect the frontend API client.

Ensure it correctly handles:

- JSON responses
- HTTP errors
- authentication errors
- 401
- 403
- 404
- 422
- 429
- 500
- 503

Do not turn every backend failure into an unhelpful:

"Request failed (500)"

Show a safe human-readable error to the user while preserving detailed diagnostics in server logs.

==================================================
14. PRODUCTION ENVIRONMENT VARIABLES
==================================================

Create or update:

.env.example

with variable NAMES only.

Never put real secrets in the repository.

Document the required production variables clearly.

At minimum inspect whether the application requires:

SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
SESSION_SECRET
APP_URL
ADMIN_PASSCODE

Only include variables actually required by the code.

==================================================
15. VERCEL CONFIGURATION
==================================================

Inspect vercel.json and all Vercel-related configuration.

Ensure the correct production environment variables are configured.

The application must work on:

https://sathisarthi.vercel.app/

Do not hardcode a preview deployment URL.

Use APP_URL or equivalent for production redirects.

Make sure Supabase Auth redirect URLs contain the production URL.

Production:

https://sathisarthi.vercel.app/**

Development/preview URLs should be configured separately where necessary.

==================================================
16. CORS
==================================================

Configure CORS correctly.

Allow:

production website origin

and required development origins.

Do not use:

Access-Control-Allow-Origin: *

for authenticated production APIs unless there is a specific justified reason.

When we later add the Android Capacitor application, make the API architecture compatible with the native application as well.

==================================================
17. SECURITY
==================================================

Perform a security review while fixing the backend.

Check:

- secret exposure
- admin authentication
- session fixation
- password hashing
- SQL injection
- XSS
- CSRF where applicable
- CORS
- rate limiting
- brute force protection
- authorization
- IDOR
- user enumeration
- webhook verification
- payment verification
- sensitive logging
- file upload validation

Do not introduce unnecessary complexity.

==================================================
18. DO NOT BREAK EXISTING FEATURES
==================================================

After fixing the backend, verify these flows:

1. Health endpoint
2. Admin first-run setup
3. Admin login
4. User registration
5. User login
6. User profile
7. Companion profile
8. Companion discovery
9. Booking
10. Messaging
11. Reviews
12. Notifications
13. Support
14. Admin moderation

Do not remove existing functionality simply to make deployment pass.

==================================================
19. TEST LOCALLY
==================================================

Create/use a local production-like environment.

Run:

npm install

npm run build

npm run dev

and test:

GET /api/health

Then test the important API endpoints.

If the project has existing tests, run them.

If tests are missing for the critical backend path, add focused tests for:

- health endpoint
- Supabase connection
- admin setup
- admin login
- authentication
- authorization

==================================================
20. TEST THE VERCEL DEPLOYMENT
==================================================

After code changes:

1. Build successfully.
2. Commit changes.
3. Push to GitHub main.
4. Deploy to Vercel.
5. Inspect Vercel Function logs.
6. Test:

https://sathisarthi.vercel.app/api/health

7. Confirm it returns valid JSON and HTTP 200 when healthy.
8. Test admin setup.
9. Test login.
10. Test a normal authenticated API request.

If deployment fails, inspect the actual Vercel runtime/build error and fix the root cause.

Do not guess.

==================================================
21. VERY IMPORTANT: DO NOT REWRITE THE PROJECT
==================================================

Preserve the existing:

- React frontend
- Vite
- Tailwind
- Express backend
- Supabase
- existing routes
- existing database schema
- existing business logic
- existing UI

Only refactor where necessary to make the system production-grade.

Do not migrate to Next.js.
Do not migrate to another database.
Do not introduce microservices.
Do not introduce Kubernetes.
Do not replace Supabase.
Do not replace Vercel.

Keep the architecture simple.

==================================================
22. FINAL DELIVERABLE
==================================================

After making the changes, give me a concise report containing:

A. EXACT ROOT CAUSE
Explain why /api/health returned HTTP 500.

B. FILES CHANGED
List every modified/created file.

C. DATABASE CHANGES
List exact Supabase migrations/SQL changes.

D. ENVIRONMENT VARIABLES
List required Vercel variables by NAME only.
Never reveal secret values.

E. VERCEL SETTINGS
Tell me exactly what I must configure in Vercel.

F. SUPABASE SETTINGS
Tell me exactly what I must configure in Supabase.

G. TEST RESULTS
Show:

/api/health = PASS/FAIL
database = PASS/FAIL
admin setup = PASS/FAIL
admin login = PASS/FAIL
user login = PASS/FAIL
booking = PASS/FAIL

H. DEPLOYMENT
Tell me exactly what command to run to build and deploy.

I. REMAINING PRODUCTION RISKS
Only list real remaining blockers.

IMPORTANT:

Do not merely tell me what I should investigate.

Actually inspect the repository, identify the root cause, modify the necessary files, and implement the fix.

Do not stop after finding an error.

Continue until the backend is correctly connected to Supabase and /api/health works in production.

The final goal is:

https://sathisarthi.vercel.app/

→ React frontend works

→ /api/health returns HTTP 200 JSON

→ backend connects to Supabase PostgreSQL

→ authentication works

→ admin setup works

→ admin login works

→ database operations work

→ no production SQLite fallback

→ no secret exposure

→ Vercel deployment works reliably

→ architecture remains scalable and maintainable.

Do not claim success until you have actually verified the endpoint after deployment.