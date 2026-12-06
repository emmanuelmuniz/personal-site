/** Language-independent data. */
export const shared = {
  name: "Emmanuel Muñiz",
  /** The name as the hero sets it, one line each; the last line takes the accent colour. */
  nameLines: ["Emmanuel", "Muñiz"],
  year: "2026",
  email: "emmanuel@emuniz.com",
  links: [
    { label: "LinkedIn", href: "https://linkedin.com/in/emmanuelmuniz", handle: "/in/emmanuelmuniz" },
    { label: "GitHub", href: "https://github.com/emmanuelmuniz", handle: "@emmanuelmuniz" },
  ],
  photo: { src: "/photo.jpg" },
  services: "https://emuniz.com",
} as const;

export const images = {
  emuniz: { src: "/work/emuniz.jpg", width: 1600, height: 1000 },
  llmCosts: { src: "/work/llm-costs.jpg", width: 1600, height: 1000 },
} as const;
