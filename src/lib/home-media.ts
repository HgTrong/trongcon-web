/** Primary guest-hero athlete plate (right-weighted crop). */
export const HERO_BANNER = "/hero-banner.png";

/** Curated gym photography — used as hero slides & club fallbacks. */
export const HERO_SLIDES = [
  {
    src: HERO_BANNER,
    alt: "Barbell training",
  },
  {
    src: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80",
    alt: "Weight room floor",
  },
  {
    src: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1800&q=80",
    alt: "Strength floor",
  },
] as const;

export const HIGHLIGHT_IMAGES = [
  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=80",
] as const;

export const CLUB_FALLBACKS = [
  "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1623874514711-0f321325f413?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80",
] as const;

export function clubImage(imageUrl: string | undefined | null, index: number) {
  if (imageUrl?.trim()) return imageUrl.trim();
  return CLUB_FALLBACKS[index % CLUB_FALLBACKS.length];
}
