"use client";

import { useEffect, useState } from "react";
import { Phone, Plus, Trash2, X } from "lucide-react";
import { z } from "zod";
import {
  ORDER_STATUSES, PAYMENT_STATUSES, type Order, type OrderItem, type OrderStatus, type PaymentStatus,
} from "@/types";
import { useOrders } from "@/lib/store/orders-store";
import { MEDICINES } from "@/lib/mock-data/medicines";
import { deliveryChargeFor } from "@/lib/mock-data/delivery";
import { DISTRICTS } from "@/lib/constants/status";
import { formatDate, formatDateTime, formatLKR } from "@/lib/utils/format";
import { orderSummary } from "@/lib/utils/calc";
import { PaymentBadge, StatusBadge } from "@/components/shared/badges";

// Draft rows keep the raw input text so partial entries are not lost while typing.
interface DraftItem {
  code: string;
  name: string;
  qty: string;
  unitPrice: string;
}

const toNumber = (value: string) => (value.trim() === "" ? NaN : Number(value));

const editSchema = z.object({
  items: z
    .array(
      z.object({
        qty: z.number({ invalid_type_error: "Enter a quantity" }).int("Quantity must be a whole number").min(1, "Quantity must be at least 1"),
        unitPrice: z.number({ invalid_type_error: "Enter a unit price" }).min(0, "Unit price cannot be negative"),
      }),
    )
    .min(1, "Add at least one medicine"),
  discount: z.number({ invalid_type_error: "Enter a discount amount" }).min(0, "Discount cannot be negative"),
});

export function OrderDetailDialog({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  const { orders } = useOrders();
  const order = orders.find((o) => o.id === orderId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!order) return null;
  // Keyed by id so the draft state resets whenever a different order opens.
  return <OrderDetailBody key={order.id} order={order} onClose={onClose} />;
}

function OrderDetailBody({ order, onClose }: { order: Order; onClose: () => void }) {
  const { setStatus, setPayment, saveOrderEdits, addNote } = useOrders();

  const [draftItems, setDraftItems] = useState<DraftItem[]>(() =>
    order.items.map((i) => ({ code: i.code, name: i.name, qty: String(i.qty), unitPrice: String(i.unitPrice) })),
  );
  const [discount, setDiscount] = useState(String(order.discount));
  const [district, setDistrict] = useState(order.district);
  const [pickCode, setPickCode] = useState(MEDICINES[0].code);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");

  const deliveryCharge = deliveryChargeFor(district);
  const liveItems: OrderItem[] = draftItems.map((d) => ({
    code: d.code,
    name: d.name,
    qty: toNumber(d.qty) || 0,
    unitPrice: toNumber(d.unitPrice) || 0,
  }));
  const summary = orderSummary({ items: liveItems, deliveryCharge, discount: toNumber(discount) || 0 });

  const updateRow = (index: number, field: "qty" | "unitPrice", value: string) => {
    setSaved(false);
    setDraftItems((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };

  const removeRow = (index: number) => {
    setSaved(false);
    setDraftItems((rows) => rows.filter((_, i) => i !== index));
  };

  const addRow = () => {
    const med = MEDICINES.find((m) => m.code === pickCode);
    if (!med) return;
    setSaved(false);
    setDraftItems((rows) => [...rows, { code: med.code, name: med.name, qty: "1", unitPrice: String(med.unitPrice) }]);
  };

  const save = () => {
    const parsed = editSchema.safeParse({
      items: draftItems.map((d) => ({ qty: toNumber(d.qty), unitPrice: toNumber(d.unitPrice) })),
      discount: toNumber(discount),
    });
    if (!parsed.success) {
      setSaved(false);
      setError(parsed.error.issues[0]?.message ?? "Check the highlighted values");
      return;
    }
    const items = draftItems.map((d, i) => ({
      code: d.code,
      name: d.name,
      qty: parsed.data.items[i].qty,
      unitPrice: parsed.data.items[i].unitPrice,
    }));
    saveOrderEdits(order.id, { items, discount: parsed.data.discount, district, deliveryCharge });
    setError(null);
    setSaved(true);
  };

  const submitNote = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    addNote(order.id, trimmed);
    setNote("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 sm:p-8" role="presentation" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-dialog-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="order-dialog-title" className="text-lg font-semibold tabular-nums text-ink">
              {order.id}
            </h2>
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.payment} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Customer, delivery, and workflow controls */}
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border border-line p-4">
              <h3 className="text-sm font-semibold text-ink">Customer</h3>
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Name" value={order.customer} />
                <Row
                  label="WhatsApp"
                  value={
                    <a href={`https://wa.me/${order.whatsapp.replace(/\D/g, "")}`} className="inline-flex items-center gap-1.5 text-teal-deep hover:underline">
                      <Phone className="h-3.5 w-3.5" />
                      {order.whatsapp}
                    </a>
                  }
                />
                <Row label="Delivery address" value={order.address} />
                <div className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <dt className="text-muted">District</dt>
                  <dd>
                    <select
                      aria-label="Delivery district"
                      value={district}
                      onChange={(e) => {
                        setSaved(false);
                        setDistrict(e.target.value);
                      }}
                      className="w-full rounded-md border border-line bg-white px-2 py-1.5 text-sm focus:border-teal focus:outline-none"
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-line p-4">
              <h3 className="text-sm font-semibold text-ink">Order workflow</h3>
              <div className="mt-3 space-y-3 text-sm">
                <label className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <span className="text-muted">Order status</span>
                  <select
                    value={order.status}
                    onChange={(e) => setStatus(order.id, e.target.value as OrderStatus)}
                    className="rounded-md border border-line bg-white px-2 py-1.5 focus:border-teal focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid grid-cols-[120px_1fr] items-center gap-2">
                  <span className="text-muted">Payment</span>
                  <select
                    value={order.payment}
                    onChange={(e) => setPayment(order.id, e.target.value as PaymentStatus)}
                    className="rounded-md border border-line bg-white px-2 py-1.5 focus:border-teal focus:outline-none"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
                <Row label="Payment method" value="Bank deposit (demo only)" />
                <Row label="Order date" value={formatDate(order.date)} />
              </div>
              <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Payment values are demonstration data. No real transaction is processed.
              </p>
            </section>
          </div>

          {/* Prescriptions */}
          <section>
            <h3 className="text-sm font-semibold text-ink">Prescriptions</h3>
            {order.prescriptionCount > 0 ? (
              <div className="mt-3 flex flex-wrap gap-3">
                {Array.from({ length: order.prescriptionCount }, (_, i) => (
                  <div
                    key={i}
                    className="grid h-24 w-20 place-items-center rounded-md border border-dashed border-line bg-paper text-center text-xs text-muted"
                  >
                    Sample image
                    <br />
                    Rx {i + 1}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">No prescription attached to this order.</p>
            )}
          </section>

          {/* Editable items */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">Medicines</h3>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Medicine to add"
                  value={pickCode}
                  onChange={(e) => setPickCode(e.target.value)}
                  className="max-w-[220px] rounded-md border border-line bg-white px-2 py-1.5 text-sm focus:border-teal focus:outline-none"
                >
                  {MEDICINES.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-sm text-ink hover:bg-paper"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>

            <div className="mt-3 overflow-x-auto rounded-lg border border-line">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="bg-paper text-left text-xs font-medium text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">Medicine</th>
                    <th className="px-3 py-2 text-right font-medium">Qty</th>
                    <th className="px-3 py-2 text-right font-medium">Unit price (LKR)</th>
                    <th className="px-3 py-2 text-right font-medium">Item total</th>
                    <th className="px-3 py-2"><span className="sr-only">Remove</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {draftItems.map((row, index) => (
                    <tr key={`${row.code}-${index}`}>
                      <td className="px-3 py-2">
                        <p className="font-medium text-ink">{row.name}</p>
                        <p className="text-xs text-muted">{row.code}</p>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          aria-label={`Quantity for ${row.name}`}
                          inputMode="numeric"
                          value={row.qty}
                          onChange={(e) => updateRow(index, "qty", e.target.value)}
                          className="w-20 rounded-md border border-line px-2 py-1 text-right tabular-nums focus:border-teal focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          aria-label={`Unit price for ${row.name}`}
                          inputMode="decimal"
                          value={row.unitPrice}
                          onChange={(e) => updateRow(index, "unitPrice", e.target.value)}
                          className="w-28 rounded-md border border-line px-2 py-1 text-right tabular-nums focus:border-teal focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-ink">
                        {formatLKR(liveItems[index].qty * liveItems[index].unitPrice)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          aria-label={`Remove ${row.name}`}
                          onClick={() => removeRow(index)}
                          className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {draftItems.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No medicines on this order.</p>}
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-2 text-sm">
                <label htmlFor="discount" className="text-muted">Discount (LKR)</label>
                <input
                  id="discount"
                  inputMode="decimal"
                  value={discount}
                  onChange={(e) => {
                    setSaved(false);
                    setDiscount(e.target.value);
                  }}
                  className="w-28 rounded-md border border-line px-2 py-1 text-right tabular-nums focus:border-teal focus:outline-none"
                />
              </div>

              <dl className="w-full space-y-1.5 rounded-xl bg-paper p-4 text-sm sm:w-72">
                <Total label="Medicine subtotal" value={formatLKR(summary.subtotal)} />
                <Total label={`Delivery (${district})`} value={formatLKR(summary.deliveryCharge)} />
                <Total label="Discount" value={`- ${formatLKR(summary.discount)}`} />
                <div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
                  <dt>Grand total</dt>
                  <dd className="tabular-nums">{formatLKR(summary.grandTotal)}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
              {error && <p role="alert" className="mr-auto text-sm text-rose-700">{error}</p>}
              {saved && !error && <p role="status" className="mr-auto text-sm text-emerald-700">Changes saved. Order list and dashboard are updated.</p>}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-paper"
              >
                Close
              </button>
              <button
                type="button"
                onClick={save}
                className="rounded-lg bg-teal px-4 py-2 text-sm font-medium text-white hover:bg-teal-deep"
              >
                Save changes
              </button>
            </div>
          </section>

          {/* Timeline and notes */}
          <div className="grid gap-4 md:grid-cols-2">
            <section>
              <h3 className="text-sm font-semibold text-ink">Order timeline</h3>
              <ol className="mt-3 space-y-3 border-l border-line pl-4">
                {[...order.timeline].reverse().map((event, i) => (
                  <li key={`${event.at}-${i}`} className="relative text-sm">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal ring-4 ring-white" />
                    <p className="text-ink">{event.label}</p>
                    <p className="text-xs tabular-nums text-muted">{formatDateTime(event.at)}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-ink">Internal notes</h3>
              <ul className="mt-3 space-y-2">
                {order.notes.length === 0 && <li className="text-sm text-muted">No internal notes yet.</li>}
                {order.notes.map((n, i) => (
                  <li key={i} className="rounded-md bg-paper px-3 py-2 text-sm text-ink">
                    {n}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <input
                  aria-label="New internal note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitNote()}
                  placeholder="Add a note for staff"
                  className="flex-1 rounded-md border border-line px-3 py-2 text-sm focus:border-teal focus:outline-none"
                />
                <button
                  type="button"
                  onClick={submitNote}
                  disabled={!note.trim()}
                  className="rounded-md border border-line px-3 py-2 text-sm text-ink hover:bg-paper disabled:opacity-40"
                >
                  Add note
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums text-ink">{value}</dd>
    </div>
  );
}
