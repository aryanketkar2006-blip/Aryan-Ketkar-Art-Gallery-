import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
// Without both values the site runs in clearly-labelled sample mode (Stage 1 behaviour).
export const backendReady = Boolean(url && key);
export const supabase = backendReady ? createClient(url!, key!) : null;
