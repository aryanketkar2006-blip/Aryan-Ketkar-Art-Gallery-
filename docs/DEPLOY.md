# Put the site online (Cloudflare Workers, free)
Cloudflare serves static sites through “Workers with static assets”. `wrangler.jsonc` already tells it to serve `/gallery` and `/admin` correctly (single-page-app mode). Do Supabase setup first and make sure everything works locally.

## Option A: deploy from your computer (simplest)
1. Create a free account at dash.cloudflare.com.
2. In the project folder run `npm run deploy`. The first time, a browser window opens so you can log in and allow Wrangler. When it finishes it prints your address, something like `https://aryan-art-gallery.YOURNAME.workers.dev`.
3. Open that address. Test the homepage, `/gallery`, `/admin` (reload the page on each; none should show “not found”), a reaction, and an upload.
4. Put that address in `.env.local` as `VITE_SITE_URL=https://…` (no trailing slash) and run `npm run deploy` again. This makes link previews (LinkedIn) point at the right image.
5. Supabase > Authentication > URL Configuration: set **Site URL** to the same address.
6. Check your link preview at linkedin.com/post-inspector.

Every later change: save, `npm run deploy`.

## Option B: automatic deploys from GitHub (optional, later)
Push the project to a GitHub repo (`.env.local` is git-ignored; never force-add it). In the Cloudflare dashboard go to Workers & Pages > Create > import a Git repository. Build command `npm run build`, deploy command `npx wrangler deploy`. Add the build variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SITE_URL`. Every push then redeploys.

## Custom domain (optional)
Buy a domain, add it to Cloudflare, then Worker > Settings > Domains & Routes > Add custom domain. Update `VITE_SITE_URL` and Supabase’s Site URL, then redeploy.

## Using Netlify instead
Delete `wrangler.jsonc`, create `public/_redirects` containing `/*  /index.html  200`, build command `npm run build`, publish directory `dist`, and set the same three variables.

## If the live site looks broken
`public/_headers` contains a strict Content-Security-Policy. If fonts, images or Supabase calls fail only on the live site, press F12 > Console and look for “Content Security Policy” errors. As a quick test, delete that one line from `public/_headers`, redeploy, and send me the error text so we can fix it properly instead of leaving it off.
