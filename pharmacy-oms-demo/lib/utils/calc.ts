import type { OrderItem } from "@/types";

export const itemTotal = (item: Pick<OrderItem, "qty" | "unitPrice">) =>
  item.qty * item.unitPrice;

export const subtotal = (items: Pick<OrderItem, "qty" | "unitPrice">[]) =>
  items.reduce((sum, item) => sum + itemTotal(item), 0);

export interface OrderTotals {
  items: Pick<OrderItem, "qty" | "unitPrice">[];
  deliveryCharge: number;
  discount: number;
}

// Single source of truth for billing: medicine subtotal + delivery - discount.
export function orderSummary({ items, deliveryCharge, discount }: OrderTotals) {
  const medicines = subtotal(items);
  return {
    subtotal: medicines,
    deliveryCharge,
    discount,
    grandTotal: Math.max(0, medicines + deliveryCharge - discount),
  };
}

export const grandTotal = (order: OrderTotals) => orderSummary(order).grandTotal;
