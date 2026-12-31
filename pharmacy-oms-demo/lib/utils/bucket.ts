import type { Order } from "@/types";
import { grandTotal } from "@/lib/utils/calc";

export type Range = "daily" | "weekly" | "monthly";

export const RANGE_LABEL: Record<Range, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

// Demo "today" is fixed so charts and stats are stable between reloads.
const REF = Date.UTC(2026, 11, 31);
const DAY = 864e5;
const SIZE: Record<Range, number> = { daily: 14, weekly: 8, monthly: 6 };

function labelFor(range: Range, k: number): string {
  const back = SIZE[range] - 1 - k;
  if (range === "monthly") {
    return new Date(Date.UTC(2026, 11 - back, 1)).toLocaleDateString("en-GB", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });
  }
  const span = range === "daily" ? DAY : 7 * DAY;
  return new Date(REF - back * span).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function bucketIndex(range: Range, order: Order): number | null {
  const size = SIZE[range];
  if (range === "monthly") {
    const [y, m] = order.date.split("-").map(Number);
    const back = 2026 * 12 + 11 - (y * 12 + (m - 1));
    return back >= 0 && back < size ? size - 1 - back : null;
  }
  const t = Date.parse(`${order.date}T00:00:00Z`);
  const span = range === "daily" ? DAY : 7 * DAY;
  const back = Math.floor((REF - t) / span);
  return back >= 0 && back < size ? size - 1 - back : null;
}

export interface Bucket {
  label: string;
  orders: number;
  revenue: number;
}

// Cancelled orders are counted as orders but excluded from revenue.
export function bucketize(orders: Order[], range: Range): Bucket[] {
  const out: Bucket[] = Array.from({ length: SIZE[range] }, (_, k) => ({
    label: labelFor(range, k),
    orders: 0,
    revenue: 0,
  }));
  for (const order of orders) {
    const idx = bucketIndex(range, order);
    if (idx === null) continue;
    out[idx].orders += 1;
    if (order.status !== "Cancelled") out[idx].revenue += grandTotal(order);
  }
  return out;
}
