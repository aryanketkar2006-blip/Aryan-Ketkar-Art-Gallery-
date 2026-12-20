# Connect Supabase, step by step
Takes about 20 minutes. Dashboard labels move around now and then; if a name differs slightly, look for the closest one.

## 1. Create the project
1. Go to supabase.com and choose **Start your project**. Sign up with GitHub or your email.
2. Create an **organization** (any name, Free plan).
3. Click **New project**. Name: `aryan-art-gallery`. **Database password:** click Generate, then copy it into a password manager or notes file. You rarely need it, but you can't see it again.
4. **Region:** pick the one closest to your visitors (a South Asia / Mumbai region if offered). Plan: Free. Click **Create new project** and wait a couple of minutes until the dashboard finishes loading.

## 2. Create the tables and security rules
1. Left sidebar: **SQL Editor** > **New query**.
2. In VS Code open `supabase/migrations/0001_schema.sql`, press Ctrl+A, Ctrl+C.
3. Paste into the SQL Editor and click **Run** (or Ctrl+Enter). Expect “Success”. Run it **once only**; running it twice gives “already exists” errors (harmless, but don’t).
4. Check: **Table Editor** should list `admins`, `artworks`, `categories`, `reactions`, `site_settings`. `categories` should have 5 rows.

## 3. Create your admin login
1. **Authentication** > **Users** > **Add user** > **Create new user**.
2. Enter your real email and a long unique password (a sentence of 4+ random words is good). If you see **Auto Confirm User**, tick it. Click Create.
3. Never write this password in a table, in code, or in a chat.

## 4. Make that user the admin
SQL Editor > New query, paste this with your real email between the quotes, Run:

    insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL';

Check **Table Editor > admins** shows exactly one row. Zero rows means the email didn’t match (typo or capital letters).

## 5. Close public sign-ups
**Authentication** > **Sign In / Providers**: turn **Allow new users to sign up** OFF and save. From now on nobody but you can have an account. Leave **Allow anonymous sign-ins** OFF too (this site doesn’t use it).

## 6. Copy the two public values
1. Click **Connect** at the top (or **Project Settings > API Keys**).
2. **Project URL** looks like `https://abcdxyz.supabase.co`.
3. **Publishable key** starts with `sb_publishable_`. If you only see older “anon” keys and a **Create new API keys** button, click it; it is safe and the old keys keep working. The site accepts either, but Supabase is retiring the old anon key, so prefer the publishable one.
4. **Never** copy the **Secret key** (`sb_secret_…`) or the **service_role** key. They bypass all security.

## 7. Connect the project
1. In the project folder, copy `.env.example` and name the copy `.env.local` (VS Code: right-click > Copy, Paste, Rename).
2. Fill in, with no quotes, no spaces around `=`, no trailing slash:

       VITE_SUPABASE_URL=https://abcdxyz.supabase.co
       VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
       VITE_SITE_URL=

3. Save. **Stop `npm run dev` (Ctrl+C) and start it again.** The values are only read at start-up.
4. Open the site. The yellow “sample content” banner should be gone, and the homepage should say nothing is published yet.

## 8. Try the admin
Open `http://localhost:5173/admin` (or click the easel). Sign in, add a drawing, and check it appears on the homepage and gallery, and that you can edit and delete it.

## 9. Prove the locks work
Open the site in a private window, press F12, open **Console**, paste this (use your own URL and publishable key) and press Enter:

    fetch("https://YOURREF.supabase.co/rest/v1/artworks",{method:"POST",headers:{apikey:"YOUR_PUBLISHABLE_KEY","Content-Type":"application/json"},body:JSON.stringify({title:"x",image_path:"x",width:1,height:1})}).then(r=>console.log(r.status))

You must see **401** or **403**. If you see **201**, stop and tell me before going further.

## 10. Keep-alive (stops the free project pausing)
GitHub repo > Settings > Secrets and variables > Actions > New repository secret. Add `SUPABASE_URL` (your project URL) and `SUPABASE_PUBLISHABLE_KEY` (the sb_publishable key). Then Actions > “Keep Supabase awake” > Run workflow once; it should turn green. GitHub may switch scheduled jobs off after about 60 days without repo activity, so glance at the Actions tab now and then.

## 11. After you deploy
**Authentication > URL Configuration**: set **Site URL** to your live address.

## If something goes wrong
- Banner still shows: the file isn’t named exactly `.env.local`, isn’t in the project folder, or you didn’t restart.
- “Email or password is incorrect”: check the user exists in Authentication > Users and is confirmed.
- “Not allowed” after sign-in: step 4 didn’t add your row to `admins`.
- Upload says “row-level security”: same cause, or the SQL didn’t finish. Check `admins` first.
- “Invalid API key”: you pasted the wrong key, or it has a space or quote around it.
- Images don’t show: Storage > buckets `artworks` and `site` should say Public.
