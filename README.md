# Drawn by Aryan

An online gallery for Aryan's drawings, with a pixel-art homepage, a private admin panel for adding and editing work, and a WhatsApp button for commission requests.

**Live site:** _add your address here after deploying (see [docs/DEPLOY.md](docs/DEPLOY.md))_

## What it does

**For visitors**
- A pixel-art hero scene: a little artist at an easel whose eyes follow your cursor, with villagers, dogs and cats strolling through the meadow
- Selected drawings on the homepage, then a full gallery with category filters, title search and "Show more"
- Drawings keep their real proportions (nothing is cropped)
- A viewer that opens each drawing large, supports Back, Esc and arrow keys, and gives every drawing its own shareable link
- Anonymous reactions (❤️ ⭐ 🔥 👏 🎨), one active reaction per browser, with no accounts or comments
- A "Commissions" button that opens WhatsApp with a ready-typed message
- Works on phones, tablets and laptops, with a skip link, keyboard support and reduced-motion support

**For Aryan (admin, at `/admin`)**
- Sign in, add drawings from a phone camera or computer (photos are resized in the browser and location data is removed)
- Edit details, reorder, hide, replace an image, delete, or clear a drawing's reactions
- Manage categories, the profile photo, About text, WhatsApp number and message, and optional "how I draw" steps
- Download a data backup file

Nothing on the site is invented: counts come from the database, and sections without real content stay hidden.

## How it fits together

```mermaid
flowchart LR
  V[Visitor's browser] -->|loads the site| C[Cloudflare: static files]
  V -->|reads drawings, sends reactions| S[(Supabase: database, login, image storage)]
  A[Aryan at /admin] -->|signs in, uploads, edits| S
```

There is no custom server. The browser talks directly to Supabase, and database rules decide what each person may do.

## Tech stack

| Part | Choice |
|---|---|
| Frontend | React 18, TypeScript, Vite 5, React Router 6 |
| Look | Plain CSS with design tokens; Fraunces, DM Sans and Pixelify Sans fonts; hero drawn in code on a canvas |
| Backend | Supabase (Postgres, Auth, Storage) |
| Hosting | Cloudflare Workers static assets (free) |
| Checks | Vitest |

## Quick start

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # opens http://localhost:5173
```

Without a `.env.local` file the site runs in **sample mode**: labelled placeholder drawings, nothing saved, reactions switched off. To connect your own Supabase project, follow [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

### Environment variables

Copy `.env.example` to `.env.local`.

| Variable | What it is |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | The public `sb_publishable_…` key (the older anon key also works) |
| `VITE_SITE_URL` | Your live address, used for link previews |

Never put a secret or `service_role` key in this project.

### Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start the local site |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Run the security and logic checks |
| `npm run deploy` | Build and publish to Cloudflare |

## Project layout

```
src/
  Home.tsx  Gallery.tsx  Lightbox.tsx  Reactions.tsx   public pages
  PixelScene.tsx                                       the animated hero
  Admin.tsx                                            admin panel (loaded only at /admin)
  config.ts  data.ts  styles.css
  lib/   supabase.ts  settings.tsx  image.ts  visitor.ts  whatsapp.ts
supabase/migrations/0001_schema.sql                    tables, security rules, storage, reaction functions
tests/                                                 security and logic checks
docs/                                                  setup, admin, deploy and maintenance guides
public/                                                favicon, link-preview image, security headers
.github/workflows/keepalive.yml                        stops the free database pausing
```

## Security model

- Row Level Security is on for every table. Visitors can read published drawings and nothing else.
- Only the single account listed in the `admins` table can add, edit or delete drawings, categories, settings and images. Public sign-ups are switched off.
- Visitors never write to the reactions table directly. They call small database functions that check every input and limit how fast one browser can react.
- Only the public key is ever used in the browser. `npm test` fails if a real key is hard-coded or a table is missing its rules.
- Reactions use a random ID stored in the visitor's browser. It is not proof of a unique person, so totals are a friendly signal, not a vote.

## Deploying and looking after it

- Put it online: [docs/DEPLOY.md](docs/DEPLOY.md)
- Use the admin panel: [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md)
- Monthly checklist, full test list and limits of the free plan: [docs/MAINTENANCE.md](docs/MAINTENANCE.md)

Free Supabase projects have no automatic backups. Download a backup from the admin panel every month, and keep your original drawing photos on your own computer.

## Status and ideas for later

Built: everything described above. Still to do on your side: connect Supabase, test on real devices, deploy, and add your real drawings and text.

Ideas, not started: a pixel version of Aryan in several outfits; a larger pixel portrait for the About section.

## Rights

All drawings and photos on this site are original work by Aryan, © Aryan, all rights reserved. Please don't reuse them without permission. The pixel scene is original artwork generated in code for this project. _Code licence: not chosen yet; add one here if you decide to share the source._