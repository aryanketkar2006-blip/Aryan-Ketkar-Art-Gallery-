import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
// New projects use a "publishable" key (sb_publishable_...). The older "anon" key still works too.
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;
// Without both values the site runs in clearly-labelled sample mode (Stage 1 behaviour).
export const backendReady = Boolean(url && key);
export const supabase = backendReady ? createClient(url!, key!) : null;
