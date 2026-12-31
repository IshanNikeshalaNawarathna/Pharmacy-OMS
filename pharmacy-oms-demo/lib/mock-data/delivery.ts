import type { DeliveryZone } from "@/types";

// Demonstration rates only.
export const DELIVERY_ZONES: DeliveryZone[] = [
  { district: "Colombo", charge: 300 },
  { district: "Gampaha", charge: 350 },
  { district: "Kalutara", charge: 400 },
  { district: "Kandy", charge: 450 },
  { district: "Galle", charge: 500 },
];

export function deliveryChargeFor(district: string): number {
  return DELIVERY_ZONES.find((zone) => zone.district === district)?.charge ?? 0;
}
