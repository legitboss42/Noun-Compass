export type ActivityStatus = "active" | "cooling" | "inactive";

const DAY_MS = 86_400_000;

/** Active: seen within 7 days. Cooling: 8 to 30 days. Inactive: longer, or never. */
export function classifyActivity(lastActivity: string | null | undefined, now: Date = new Date()): ActivityStatus {
  const seen = lastActivity ? Date.parse(lastActivity) : Number.NaN;
  if (Number.isNaN(seen)) return "inactive";
  const days = (now.getTime() - seen) / DAY_MS;
  if (days <= 7) return "active";
  return days <= 30 ? "cooling" : "inactive";
}
