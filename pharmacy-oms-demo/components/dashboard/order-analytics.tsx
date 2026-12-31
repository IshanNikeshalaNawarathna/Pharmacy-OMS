"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ORDER_STATUSES, type Order } from "@/types";
import { bucketize, RANGE_LABEL, type Range } from "@/lib/utils/bucket";
import { formatLKR } from "@/lib/utils/format";

const RANGES: Range[] = ["daily", "weekly", "monthly"];
const AXIS = { fontSize: 12, fill: "#5F6B7A" };

export function OrderAnalytics({ orders }: { orders: Order[] }) {
  const [range, setRange] = useState<Range>("daily");

  const buckets = useMemo(() => bucketize(orders, range), [orders, range]);
  const orderCount = buckets.reduce((sum, b) => sum + b.orders, 0);
  const revenue = buckets.reduce((sum, b) => sum + b.revenue, 0);

  const statusData = useMemo(
    () => ORDER_STATUSES.map((status) => ({ status, count: orders.filter((o) => o.status === status).length })),
    [orders],
  );

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <section className="rounded-xl border border-line bg-white p-5 xl:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">Order volume</h2>
            <p className="mt-0.5 text-sm tabular-nums text-muted">
              {orderCount} orders · {formatLKR(revenue)} revenue in this period
            </p>
          </div>
          <div role="tablist" aria-label="Chart period" className="inline-flex rounded-lg bg-paper p-1">
            {RANGES.map((r) => (
              <button
                key={r}
                role="tab"
                aria-selected={range === r}
                onClick={() => setRange(r)}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  range === r ? "bg-white font-medium text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {RANGE_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E2E6E9" />
              <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#F6F7F5" }} contentStyle={{ borderRadius: 8, borderColor: "#E2E6E9", fontSize: 12 }} />
              <Bar dataKey="orders" name="Orders" fill="#0E7C7B" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-base font-semibold text-ink">Status distribution</h2>
        <p className="mt-0.5 text-sm text-muted">Orders by current status</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
              <XAxis type="number" hide allowDecimals={false} />
              <YAxis type="category" dataKey="status" width={128} tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#F6F7F5" }} contentStyle={{ borderRadius: 8, borderColor: "#E2E6E9", fontSize: 12 }} />
              <Bar dataKey="count" name="Orders" fill="#13233B" radius={[0, 4, 4, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
