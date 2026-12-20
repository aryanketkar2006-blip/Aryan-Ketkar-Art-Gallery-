# Drawn by Aryan (Aryan Art Gallery)
React + TypeScript + Vite + Supabase. No custom server.

    npm install
    npm run dev      # http://localhost:5173
    npm run build

## Stages
1. Frontend + foundation. DONE.
2. Supabase schema, security rules, storage buckets, anonymous reactions, keep-alive job. DONE (setup guide: docs/SUPABASE_SETUP.md).
3. Admin panel at /admin (login, upload with browser-side resize, edit/delete, featured, categories, profile photo, site text). DONE (docs/ADMIN_GUIDE.md).
4. QA, accessibility pass, deployment, backup guide. NEXT.

## Modes
Without `.env.local` the site shows labelled sample drawings (nothing saved). With it, it reads real data and reactions work.
Add and edit drawings at /admin.
Never put the service_role key in this project.
