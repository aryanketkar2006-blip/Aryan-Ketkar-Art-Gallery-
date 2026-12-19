# Drawn by Aryan (Aryan Art Gallery)

React + TypeScript + Vite. No custom server. Backend (Supabase) arrives in Stage 2.

## Run it
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # type-check + production build (passes as of Stage 1)

## Stages
1. **Frontend + foundation (this zip):** pixel hero, About, selected drawings (masonry, no cropping), full gallery (filter, search, show more), lightbox (Back button, Esc, arrows, focus trap), WhatsApp section, responsive nav.
2. Supabase: schema, security rules (RLS), storage, anonymous reaction function, keep-alive job.
3. Admin panel: login, upload (browser-side resize + EXIF strip), edit/delete, featured, categories, profile photo, site text.
4. QA, accessibility pass, deployment (Cloudflare Pages or Netlify), backup guide.

## Honest status
- All drawings are **sample placeholders** (src/data.ts). Nothing is saved anywhere yet.
- Reactions are visible but switched off until Stage 2.
- WhatsApp button stays disabled until you set `whatsappNumber` in src/config.ts.
- The pixel artist is a generic stand-in; tell me how you look and I'll restyle it.
- The About text and photo are marked placeholders. Nothing about you is invented.
- The Process section is hidden until you add real steps to `site.process`.

## Security rules for later
Only the public anon key ever goes in `.env.local`. Never commit `.env*` files and never use the service_role key in this app.
