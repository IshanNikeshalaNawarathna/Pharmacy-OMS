"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Order, OrderItem, OrderStatus, PaymentStatus } from "@/types";
import { buildMockOrders } from "@/lib/mock-data/orders";

export interface OrderEdits {
  items: OrderItem[];
  discount: number;
  district: string;
  deliveryCharge: number;
}

interface OrdersContextValue {
  orders: Order[];
  setStatus: (id: string, status: OrderStatus) => void;
  setPayment: (id: string, payment: PaymentStatus) => void;
  saveOrderEdits: (id: string, edits: OrderEdits) => void;
  addNote: (id: string, note: string) => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

// Demo-only, in-memory store. Replace these actions with API calls when the backend is added.
export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => buildMockOrders());

  const patch = useCallback(
    (id: string, fn: (order: Order) => Order) =>
      setOrders((prev) => prev.map((o) => (o.id === id ? fn(o) : o))),
    [],
  );

  const value = useMemo<OrdersContextValue>(() => {
    const log = (label: string) => ({ at: new Date().toISOString(), label });
    return {
      orders,
      setStatus: (id, status) =>
        patch(id, (o) => ({ ...o, status, timeline: [...o.timeline, log(`Moved to ${status}`)] })),
      setPayment: (id, payment) =>
        patch(id, (o) => ({ ...o, payment, timeline: [...o.timeline, log(`Payment marked ${payment}`)] })),
      saveOrderEdits: (id, edits) =>
        patch(id, (o) => ({ ...o, ...edits, timeline: [...o.timeline, log("Order details edited")] })),
      addNote: (id, note) => patch(id, (o) => ({ ...o, notes: [...o.notes, note] })),
    };
  }, [orders, patch]);

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used inside OrdersProvider");
  return ctx;
}
