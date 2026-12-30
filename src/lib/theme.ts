/** Community main color. Every option keeps AA contrast with the light text used on top of it. */
export const themes: Record<string, { label: string; primary: string }> = {
  terracota: { label: "Terracota", primary: "oklch(0.58 0.125 38)" },
  vinho: { label: "Vinho", primary: "oklch(0.45 0.13 15)" },
  mata: { label: "Verde-mata", primary: "oklch(0.42 0.075 160)" },
  petroleo: { label: "Petróleo", primary: "oklch(0.46 0.075 210)" },
  marinho: { label: "Azul-marinho", primary: "oklch(0.4 0.1 260)" },
  ameixa: { label: "Ameixa", primary: "oklch(0.45 0.12 320)" },
  grafite: { label: "Grafite", primary: "oklch(0.4 0.02 60)" },
};

export function applyTheme(key: string) {
  const root = document.documentElement;
  const theme = themes[key];
  if (!theme || key === "terracota") {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--ring");
    return;
  }
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--ring", theme.primary);
}
