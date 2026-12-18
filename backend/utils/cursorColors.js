export const COLORS = [
  "#3b82f6",
  "#14b8a6",
  "#f97316",
  "#ec4899",
  "#a855f7",
  "#eab308",
];

export function pickColor(used = []) {
  const free = COLORS.find((c) => !used.includes(c));
  return free || COLORS[used.length % COLORS.length];
}
