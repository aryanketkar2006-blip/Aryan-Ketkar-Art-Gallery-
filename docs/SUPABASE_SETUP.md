# Supabase setup (about 15 minutes)
Dashboard labels change now and then; the ideas stay the same.

1. **Create the project.** supabase.com > New project. Pick the region closest to your visitors (a South Asia region if offered). Save the database password somewhere safe.
2. **Create the tables and rules.** SQL Editor > New query. Paste all of `supabase/migrations/0001_schema.sql` > Run. It must say "Success".
3. **Create your admin login.** Authentication > Users > Add user > enter your email and a long unique password > tick auto-confirm. Never store this password in a table or in code.
4. **Make that user the admin.** SQL Editor, run (with your real email):
   `insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';`
5. **Close public sign-ups.** Authentication > Sign In / Providers (or Settings): turn OFF "Allow new users to sign up". Now only your account can exist.
6. **Copy two values.** Project Settings > API: the **Project URL** and the **anon / publishable** key. Never copy the service_role / secret key anywhere in this project.
7. **Connect the site.** Copy `.env.example` to `.env.local`, fill both values, restart `npm run dev`. The yellow "sample content" banner disappears.
8. **Keep-alive.** Free projects pause after about a week without activity. On GitHub: repo > Settings > Secrets and variables > Actions > add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Then Actions > "Keep Supabase awake" > Run workflow once to test. GitHub can switch scheduled jobs off after ~60 days of no repo activity, so check the Actions tab now and then.
9. **Backups.** Free plans have no automatic backups. Keep your original drawings on your own computer, and export the database tables monthly (Table Editor > export CSV).

## Checks before trusting it
- Logged out, you can read artworks but cannot insert/update/delete anything (the Stage 3 admin and the tests in Stage 4 cover this).
- In the Table Editor, `reactions` rows only appear after someone reacts.
- Never commit `.env.local`.
