"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ArrowUpDown, Search } from "lucide-react";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/types";
import { DISTRICTS } from "@/lib/constants/status";
import { formatDate, formatLKR } from "@/lib/utils/format";
import { grandTotal } from "@/lib/utils/calc";
import { PaymentBadge, StatusBadge } from "@/components/shared/badges";

type SortKey = "date" | "total" | "customer";
type Sort = { key: SortKey; dir: "asc" | "desc" };

interface OrdersTableProps {
  orders: Order[];
  pageSize?: number;
  onSelect: (id: string) => void;
}

export function OrdersTable({ orders, pageSize = 10, onSelect }: OrdersTableProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "All">("All");
  const [district, setDistrict] = useState<string>("All");
  const [sort, setSort] = useState<Sort>({ key: "date", dir: "desc" });
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qDigits = q.replace(/\s/g, "");
    const filtered = orders.filter(
      (o) =>
        (status === "All" || o.status === status) &&
        (district === "All" || o.district === district) &&
        (!q ||
          o.id.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.whatsapp.replace(/\s/g, "").includes(qDigits)),
    );
    const compare = (a: Order, b: Order) => {
      if (sort.key === "total") return grandTotal(a) - grandTotal(b);
      if (sort.key === "date") return a.date.localeCompare(b.date);
      return a.customer.localeCompare(b.customer);
    };
    return [...filtered].sort((a, b) => (sort.dir === "asc" ? compare(a, b) : compare(b, a)));
  }, [orders, query, status, district, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * pageSize, (current + 1) * pageSize);
  const from = rows.length === 0 ? 0 : current * pageSize + 1;
  const to = Math.min(rows.length, (current + 1) * pageSize);

  const toggleSort = (key: SortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "customer" ? "asc" : "desc" },
    );
  };

  const resetFilters = () => {
    setQuery("");
    setStatus("All");
    setDistrict("All");
    setPage(0);
  };

  const SortButton = ({ k, label, align = "left" }: { k: SortKey; label: string; align?: "left" | "right" }) => {
    const active = sort.key === k;
    const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
    return (
      <button
        type="button"
        onClick={() => toggleSort(k)}
        className={`inline-flex items-center gap-1 hover:text-ink ${align === "right" ? "flex-row-reverse" : ""} ${
          active ? "text-ink" : ""
        }`}
      >
        {label}
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className="rounded-xl border border-line bg-white">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block lg:w-96">
          <span className="sr-only">Search orders</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search by order ID, customer or WhatsApp"
            className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm placeholder:text-muted/70 focus:border-teal focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by order status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as OrderStatus | "All");
              setPage(0);
            }}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-teal focus:outline-none"
          >
            <option value="All">All statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by district"
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setPage(0);
            }}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-teal focus:outline-none"
          >
            <option value="All">All districts</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-paper text-left text-xs font-medium text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Order ID</th>
              <th className="px-4 py-3 font-medium">
                <SortButton k="customer" label="Customer" />
              </th>
              <th className="px-4 py-3 font-medium">WhatsApp</th>
              <th className="px-4 py-3 font-medium">
                <SortButton k="date" label="Order date" />
              </th>
              <th className="px-4 py-3 font-medium">District</th>
              <th className="px-4 py-3 text-right font-medium">
                <SortButton k="total" label="Total" align="right" />
              </th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Order status</th>
              <th className="px-4 py-3 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((o) => (
              <tr
                key={o.id}
                onClick={() => onSelect(o.id)}
                className="cursor-pointer transition-colors hover:bg-paper/70"
              >
                <td className="px-4 py-3 font-medium tabular-nums text-ink">{o.id}</td>
                <td className="px-4 py-3 text-ink">{o.customer}</td>
                <td className="px-4 py-3 tabular-nums text-muted">{o.whatsapp}</td>
                <td className="px-4 py-3 tabular-nums text-muted">{formatDate(o.date)}</td>
                <td className="px-4 py-3 text-muted">{o.district}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-ink">{formatLKR(grandTotal(o))}</td>
                <td className="px-4 py-3">
                  <PaymentBadge status={o.payment} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(o.id);
                    }}
                    className="rounded-md px-2.5 py-1 text-sm font-medium text-teal-deep hover:bg-teal-soft"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <p className="text-sm font-medium text-ink">No orders match these filters</p>
            <p className="text-sm text-muted">Try a different search term or clear the filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:bg-paper"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="tabular-nums text-muted">
          Showing {from}–{to} of {rows.length} orders
        </p>
        <div className="flex items-center gap-2">
          <span className="tabular-nums text-muted">
            Page {current + 1} of {pageCount}
          </span>
          <button
            type="button"
            aria-label="Previous page"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
            className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink hover:bg-paper disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next page"
            disabled={current >= pageCount - 1}
            onClick={() => setPage(current + 1)}
            className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink hover:bg-paper disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
