// One place for the app colors, so all screens look the same.
export const COLORS = {
  primary: "#4F46E5",     // indigo
  primaryDark: "#3730A3",
  primaryLight: "#EEF2FF",
  background: "#F5F7FB",
  card: "#FFFFFF",
  text: "#1E293B",
  muted: "#64748B",
  border: "#E2E8F0",
  danger: "#DC2626",
  success: "#16A34A",
};

// Return the letter grade and its color for a mark (0 - 100)
export function getGrade(mark) {
  if (mark >= 90) return { letter: "A", color: "#16A34A" };
  if (mark >= 80) return { letter: "B", color: "#2563EB" };
  if (mark >= 70) return { letter: "C", color: "#0891B2" };
  if (mark >= 60) return { letter: "D", color: "#F59E0B" };
  return { letter: "F", color: "#DC2626" };
}
