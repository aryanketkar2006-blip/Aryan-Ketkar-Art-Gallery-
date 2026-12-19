// Central site settings. Stage 3 moves the editable ones into the admin panel.
export const site = {
  brand: "Drawn by Aryan",
  tagline: "A gallery of things I’ve drawn.",
  featuredCount: 6,
  // International format, digits only, e.g. "919876543210". Left empty until you supply it.
  whatsappNumber: "",
  whatsappMessage: "Hi Aryan, I saw your gallery and I’d like to ask about a commission.",
  profileImage: null as string | null,
  about: "",
  process: [] as { title: string; text: string }[], // section stays hidden until you write real steps
  social: [] as { label: string; url: string }[],
};
export const REACTIONS = [
  { key: "heart", emoji: "❤️", label: "Love" },
  { key: "star", emoji: "⭐", label: "Favourite" },
  { key: "fire", emoji: "🔥", label: "Fire" },
  { key: "clap", emoji: "👏", label: "Applause" },
  { key: "art", emoji: "🎨", label: "Creative" },
];
