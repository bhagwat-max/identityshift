# IdentityShift setup (everything here is free)

The app works with NO setup: progress is saved in the browser and you can export a backup.
The steps below are optional and unlock accounts, sync and push reminders.

## 1. Free sync (Supabase)
1. Sign up at supabase.com (free plan) and create a project.
2. Open SQL Editor, paste everything from `supabase.sql`, click Run.
3. Authentication > URL Configuration: set Site URL to your Vercel URL, and add http://localhost:3000 to Redirect URLs (also add your Vercel URL).
4. Project Settings > API: copy the Project URL and the anon public key.
5. Vercel > your project > Settings > Environment Variables: add
   NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Redeploy.
   For local use, copy `.env.example` to `.env.local` and fill the same values.

## 2. Free push reminders (needs step 1)
1. Run: npx web-push generate-vapid-keys
2. Add the PUBLIC key to Vercel as NEXT_PUBLIC_VAPID_PUBLIC_KEY, then redeploy.
3. In GitHub: repo > Settings > Secrets and variables > Actions, add 4 secrets:
   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (Supabase > Project Settings > API > service_role, keep secret),
   VAPID_PUBLIC, VAPID_PRIVATE.
4. The workflow `.github/workflows/reminders.yml` then runs every 15 minutes.
5. In the app: Journal > Settings > Daily push reminder > Turn on.
Notes: GitHub may delay scheduled runs by several minutes, so reminders are approximate.
On iPhone, install the app to the Home Screen first.

## 3. Free analytics
Vercel > your project > Analytics tab > Enable Web Analytics (free on Hobby).
