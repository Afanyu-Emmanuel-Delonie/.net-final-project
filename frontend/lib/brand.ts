export const CLUB_COLORS: Record<string, string> = {
  MAR: "#2563EB",
  APR: "#047857",
  RAY: "#9A3412",
  POL: "#1F2937",
  KIY: "#BE185D",
  MUK: "#059669",
  ETI: "#D97706",
  GIC: "#7C3AED",
  BUG: "#B91C1C",
  ASK: "#CA8A04",
  GOR: "#4D7C0F",
  VIS: "#0E7490",
  MUS: "#6D28D9",
  HER: "#475569",
};

export const CLUB_NAMES: Record<string, string> = {
  MAR: "Marines FC",
  APR: "APR FC",
  RAY: "Rayon Sports",
  POL: "Police FC",
  KIY: "Kiyovu SC",
  MUK: "Mukura VS",
  ETI: "Etincelles FC",
  GIC: "Gicumbi FC",
  BUG: "Bugesera FC",
  ASK: "AS Kigali",
  GOR: "Gorilla FC",
  VIS: "Vision Generation",
  MUS: "Musanze FC",
  HER: "Heroes FC",
};

export const ClubBrand = {
  colorFor(shortCode: string): string {
    return CLUB_COLORS[shortCode.toUpperCase()] || "#0B6E4F";
  },
  nameFor(shortCode: string): string {
    return CLUB_NAMES[shortCode.toUpperCase()] || shortCode;
  },
};
