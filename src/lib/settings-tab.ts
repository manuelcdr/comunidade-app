/** Tab of "Configurar a comunidade", kept in the address (`?aba=recursos`). */
const tabs = ["identidade", "recursos", "contato"] as const;
export type SettingsTab = (typeof tabs)[number];

export function settingsTab(search: Record<string, unknown>): { aba?: SettingsTab } {
  const aba = tabs.find((tab) => tab === search["aba"]);
  return aba ? { aba } : {};
}
