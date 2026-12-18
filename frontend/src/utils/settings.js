const KEY = "loomcode_settings";

export const DEFAULT_SETTINGS = { fontSize: 13, theme: "vs-dark", color: "" };

export const THEMES = [
  { id: "vs-dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "hc-black", label: "High contrast" },
];

export const FONT_SIZES = [12, 13, 14, 16, 18];

export const COLOR_CHOICES = [
  { value: "#3b82f6", label: "Blue" },
  { value: "#14b8a6", label: "Teal" },
  { value: "#f97316", label: "Orange" },
  { value: "#ec4899", label: "Pink" },
  { value: "#a855f7", label: "Purple" },
  { value: "#eab308", label: "Yellow" },
];

export function loadSettings() {
  try {
    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(localStorage.getItem(KEY) || "{}"),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}
