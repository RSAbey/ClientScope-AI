# Authentication Setup (Phase 02)

## 1. Create a Supabase project

1. Go to https://supabase.com/dashboard
2. Create a new project
3. Copy **Project URL** and **anon public** key into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

## 2. Run the database migration

In Supabase → **SQL Editor**, paste and run:

`supabase/migrations/001_profiles_rbac.sql`

This creates:

- `user_role` enum: `admin | sales | manager | intern`
- `profiles` table linked to `auth.users`
- RLS policies
- Trigger to create a profile on signup

## 3. Enable Google Login

1. Supabase → **Authentication** → **Providers** → enable **Google**
2. Add Google OAuth Client ID / Secret from Google Cloud Console
3. Add redirect URL:

```
https://<project-ref>.supabase.co/auth/v1/callback
```

4. In your app, authorized redirect is handled by:

```
http://localhost:3000/auth/callback
```

Also add this URL under Supabase **Authentication → URL Configuration → Redirect URLs**.

## 4. Email templates (password reset)

Set Site URL to `http://localhost:3000` (dev) and ensure redirect allow-list includes:

- `http://localhost:3000/auth/callback`
- `http://localhost:3000/reset-password`

## 5. Start the app

```bash
npm run dev
```

Open:

- `/login` — sign in
- `/register` — create account
- `/forgot-password` — request reset
- `/app/dashboard` — protected workspace
