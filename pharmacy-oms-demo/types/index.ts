export const ORDER_STATUSES = [
  "New",
  "Pending Verification",
  "Confirmed",
  "Awaiting Payment",
  "Packing",
  "Ready for Dispatch",
  "Dispatched",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface Medicine {
  code: string;
  name: string;
  generic: string;
  category: string;
  unitPrice: number;
  stock: number;
}

export interface OrderItem {
  code: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface TimelineEvent {
  at: string;
  label: string;
}

export interface Order {
  id: string;
  customer: string;
  whatsapp: string;
  date: string; // YYYY-MM-DD
  district: string;
  address: string;
  items: OrderItem[];
  deliveryCharge: number;
  discount: number;
  status: OrderStatus;
  payment: PaymentStatus;
  prescriptionCount: number;
  timeline: TimelineEvent[];
  notes: string[];
}

export interface DeliveryZone {
  district: string;
  charge: number;
}
