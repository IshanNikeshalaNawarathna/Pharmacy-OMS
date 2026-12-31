"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCards } from "@/components/dashboard/stat-cards";
import { OrderAnalytics } from "@/components/dashboard/order-analytics";
import { OrdersTable } from "@/components/orders/orders-table";
import { OrderDetailDialog } from "@/components/orders/order-detail-dialog";
import { useOrders } from "@/lib/store/orders-store";

export default function DashboardPage() {
  const { orders } = useOrders();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Order flow, revenue and fulfilment across all five delivery districts." />
      <StatCards orders={orders} />
      <OrderAnalytics orders={orders} />
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Recent orders</h2>
          <p className="text-sm text-muted">Newest first. Select a row to open the order.</p>
        </div>
        <OrdersTable orders={orders} pageSize={8} onSelect={setSelectedId} />
      </section>
      <OrderDetailDialog orderId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
