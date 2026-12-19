export interface Artwork {
  id: string; title: string; description?: string; medium?: string; year?: number;
  category: string; src: string; thumb: string; width: number; height: number;
  alt: string; featured: boolean;
}
