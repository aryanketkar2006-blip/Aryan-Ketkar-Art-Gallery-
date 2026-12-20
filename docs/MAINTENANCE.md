# Keeping it healthy

## Every month (10 minutes)
1. Admin > **Backup** > Download data backup. Save it to a cloud drive too.
2. Check your original drawing photos are safe on your own computer. The site stores resized copies only.
3. GitHub > Actions: the “Keep Supabase awake” job should be green.
4. Visit the live site once, from your phone. Open a drawing, try a reaction.
5. Supabase dashboard > Storage/Usage: make sure you’re far from the free limits (1 GB files, 5 GB bandwidth).

## Before you share the link (full test, on a real phone and a laptop)
- Homepage: hero fills the screen, no blank strip, menu opens on phone, easel opens sign-in.
- Resize the browser (or use F12 > device toolbar) to 360, 768 and 1280 px wide: nothing overflows sideways.
- Gallery: filter, search, Show more, open a drawing, Esc/Back closes it, Next/Previous work.
- Keyboard only: Tab reaches everything; the first Tab offers “Skip to content”.
- Reactions: add, change, remove; counts update.
- WhatsApp button opens WhatsApp with your message ready.
- Admin: sign in, add, edit, replace image, delete, category add/rename, site text, profile photo, backup download, sign out.
- Signed out in a private window: `/admin` shows sign-in; the console test in SUPABASE_SETUP step 9 returns 401/403.
- Run `npm test` and `npm run build` before each deploy. Both must pass.

## Limits to remember
Free Supabase: about 1 GB files, 5 GB monthly bandwidth, projects pause after a week without activity (the keep-alive job prevents it), and no automatic backups.
