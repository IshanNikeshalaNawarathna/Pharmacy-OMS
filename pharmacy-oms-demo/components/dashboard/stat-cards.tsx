import {
  CheckCircle2, PackageCheck, PackageOpen, ShieldCheck, ShoppingBag, Sparkles, Truck, Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Order } from "@/types";

interface Card {
  label: string;
  value: number;
  icon: LucideIcon;
  hint: string;
}

export function StatCards({ orders }: { orders: Order[] }) {
  const count = (fn: (o: Order) => boolean) => orders.filter(fn).length;

  const cards: Card[] = [
    { label: "Total orders", value: orders.length, icon: ShoppingBag, hint: "All statuses" },
    { label: "New orders", value: count((o) => o.status === "New"), icon: Sparkles, hint: "Awaiting first review" },
    { label: "Pending verification", value: count((o) => o.status === "Pending Verification"), icon: ShieldCheck, hint: "Prescription check" },
    { label: "Confirmed orders", value: count((o) => o.status === "Confirmed"), icon: CheckCircle2, hint: "Approved by staff" },
    { label: "Pending payments", value: count((o) => o.payment === "Pending"), icon: Wallet, hint: "Not yet paid" },
    { label: "Ready for packing", value: count((o) => o.status === "Confirmed" && o.payment === "Paid"), icon: PackageOpen, hint: "Confirmed and paid" },
    { label: "Dispatched orders", value: count((o) => o.status === "Dispatched"), icon: Truck, hint: "With courier" },
    { label: "Delivered orders", value: count((o) => o.status === "Delivered"), icon: PackageCheck, hint: "Completed" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="rounded-xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{card.label}</p>
              <Icon className="h-4 w-4 text-teal" aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-ink">{card.value}</p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
