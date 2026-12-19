import { useEffect, useState } from "react";
import type { Artwork } from "./types";
import { backendReady, supabase } from "./lib/supabase";

// Stage 1: clearly-labelled SAMPLE data. Stage 2 replaces getArtworks() with real Supabase reads.
export const isSample = !backendReady;
export const CATEGORIES = ["Portraits", "Animals", "Nature", "Still Life", "Other"];

const ph = (w: number, h: number, n: number) => {
  const hue = [38, 210, 12, 100, 280, 160][n % 6];
  const s = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><rect width='100%' height='100%' fill='hsl(${hue} 35% 88%)'/><path d='M0 ${h * 0.7}Q${w * 0.3} ${h * 0.5} ${w * 0.6} ${h * 0.65}T${w} ${h * 0.55}V${h}H0z' fill='hsl(${hue} 30% 78%)'/><text x='50%' y='46%' text-anchor='middle' font-family='sans-serif' font-size='${Math.round(w / 14)}' fill='hsl(${hue} 25% 35%)'>Sample ${n}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(s)}`;
};
const dims: [number, number, string, boolean][] = [
  [800, 1000, "Portraits", true], [1000, 750, "Animals", true], [800, 800, "Nature", true],
  [800, 1100, "Still Life", true], [1100, 750, "Portraits", true], [900, 900, "Other", true],
  [800, 1000, "Animals", false], [1000, 800, "Nature", false], [800, 1000, "Still Life", false], [1000, 700, "Other", false],
];
const SAMPLE: Artwork[] = dims.map(([w, h, category, featured], i) => ({
  id: `sample-${i + 1}`, title: `Sample drawing ${i + 1}`,
  description: "Placeholder only. Your real drawings, titles and details are added from the admin panel.",
  category, width: w, height: h, src: ph(w, h, i + 1), thumb: ph(w, h, i + 1),
  alt: `Placeholder image ${i + 1}`, featured,
}));

export async function getArtworks(): Promise<Artwork[]> {
  if (!supabase) return SAMPLE;
  const { data, error } = await supabase
    .from("artworks")
    .select("id,title,description,medium,year,image_path,thumb_path,width,height,alt_text,featured,categories(name)")
    .eq("published", true).order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  const sb = supabase;
  const url = (p: string) => sb.storage.from("artworks").getPublicUrl(p).data.publicUrl;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => ({
    id: r.id, title: r.title, description: r.description ?? undefined, medium: r.medium ?? undefined, year: r.year ?? undefined,
    category: r.categories?.name ?? "Other", src: url(r.image_path), thumb: url(r.thumb_path ?? r.image_path),
    width: r.width, height: r.height, alt: r.alt_text || r.title, featured: r.featured,
  }));
}

export function useArtworks() {
  const [items, setItems] = useState<Artwork[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { getArtworks().then(setItems).catch(() => setError(true)); }, []);
  return { items, error };
}
