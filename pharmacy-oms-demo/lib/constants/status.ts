import type { OrderStatus, PaymentStatus } from "@/types";

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  New: "bg-sky-50 text-sky-700 ring-sky-200",
  "Pending Verification": "bg-amber-50 text-amber-800 ring-amber-200",
  Confirmed: "bg-teal-soft text-teal-deep ring-teal/20",
  "Awaiting Payment": "bg-orange-50 text-orange-800 ring-orange-200",
  Packing: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "Ready for Dispatch": "bg-violet-50 text-violet-700 ring-violet-200",
  Dispatched: "bg-blue-50 text-blue-700 ring-blue-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-300",
};

export const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  Pending: "bg-amber-50 text-amber-800 ring-amber-200",
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Failed: "bg-rose-50 text-rose-700 ring-rose-200",
  Refunded: "bg-slate-100 text-slate-600 ring-slate-300",
};

export const DISTRICTS = ["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle"] as const;
