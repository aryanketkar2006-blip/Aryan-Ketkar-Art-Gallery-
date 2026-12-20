# Drawn by Aryan (Aryan Art Gallery)
React + TypeScript + Vite + Supabase. No custom server.

    npm install
    npm run dev      # http://localhost:5173
    npm run build
    npm test         # security and logic checks
    npm run deploy   # build + publish to Cloudflare (see docs/DEPLOY.md)

## Stages
1. Frontend + foundation. DONE.
2. Supabase schema, security rules, storage buckets, anonymous reactions, keep-alive job. DONE (setup guide: docs/SUPABASE_SETUP.md).
3. Admin panel at /admin (login, upload with browser-side resize, edit/delete, featured, categories, profile photo, site text). DONE (docs/ADMIN_GUIDE.md).
4. Accessibility pass, tests, deployment config, backup tool, guides. DONE (docs/DEPLOY.md, docs/MAINTENANCE.md).

## Modes
Without `.env.local` the site shows labelled sample drawings (nothing saved). With it, it reads real data and reactions work.
Add and edit drawings at /admin.
Never put a secret or service_role key in this project.
Guides: docs/SUPABASE_SETUP.md, docs/ADMIN_GUIDE.md, docs/DEPLOY.md, docs/MAINTENANCE.md.
