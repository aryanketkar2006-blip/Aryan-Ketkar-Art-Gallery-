import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { site } from "../config";
import { supabase } from "./supabase";
export type Settings = typeof site;
const Ctx = createContext<Settings>(site);
export const useSettings = () => useContext(Ctx);
export async function fetchSettings(): Promise<Settings> {
  if (!supabase) return site;
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (!data) return site;
  const sb = supabase;
  return {
    ...site, tagline: data.tagline || site.tagline, about: data.about || "", whatsappNumber: data.whatsapp_number || "",
    whatsappMessage: data.whatsapp_message || site.whatsappMessage,
    profileImage: data.profile_image_path ? sb.storage.from("site").getPublicUrl(data.profile_image_path).data.publicUrl : null,
    process: Array.isArray(data.process) ? data.process : [],
  };
}
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Settings>(site);
  useEffect(() => { fetchSettings().then(setS).catch(() => {}); }, []);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}
