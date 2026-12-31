import type { OrderStatus, PaymentStatus } from "@/types";
import { ORDER_STATUS_STYLE, PAYMENT_STATUS_STYLE } from "@/lib/constants/status";

const base = "inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`${base} ${ORDER_STATUS_STYLE[status]}`}>{status}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <span className={`${base} ${PAYMENT_STATUS_STYLE[status]}`}>{status}</span>;
}
