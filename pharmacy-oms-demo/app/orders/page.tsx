"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { OrdersTable } from "@/components/orders/orders-table";
import { OrderDetailDialog } from "@/components/orders/order-detail-dialog";
import { useOrders } from "@/lib/store/orders-store";

export default function OrdersPage() {
  const { orders } = useOrders();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description={`${orders.length} orders in the demo. Filter by status or district, or open an order to edit it.`}
      />
      <OrdersTable orders={orders} pageSize={10} onSelect={setSelectedId} />
      <OrderDetailDialog orderId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
