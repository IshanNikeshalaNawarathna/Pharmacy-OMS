"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3, CreditCard, FileText, LayoutDashboard, PackageCheck, PanelLeftClose,
  PanelLeftOpen, Pill, Receipt, Settings, ShoppingBag, Truck, UserCog, Users,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  ready: boolean;
}

// `ready` marks pages built in this phase. The others are listed so the full
// navigation is visible, but they stay disabled until their pages exist.
const NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, ready: true },
  { label: "Orders", href: "/orders", icon: ShoppingBag, ready: true },
  { label: "Prescriptions", href: "/prescriptions", icon: FileText, ready: false },
  { label: "Medicines", href: "/medicines", icon: Pill, ready: false },
  { label: "Customers", href: "/customers", icon: Users, ready: false },
  { label: "Billing & Invoices", href: "/invoices", icon: Receipt, ready: false },
  { label: "Packing", href: "/packing", icon: PackageCheck, ready: false },
  { label: "Deliveries", href: "/deliveries", icon: Truck, ready: false },
  { label: "Payments", href: "/payments", icon: CreditCard, ready: false },
  { label: "Reports", href: "/reports", icon: BarChart3, ready: false },
  { label: "Staff Management", href: "/staff", icon: UserCog, ready: false },
  { label: "Settings", href: "/settings", icon: Settings, ready: false },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-white transition-[width] duration-200 md:flex ${
          collapsed ? "w-[72px]" : "w-60"
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 px-4">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal text-sm font-semibold text-white">
            Rx
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">Pharmacy OMS</p>
              <p className="truncate text-xs text-muted">Demo workspace</p>
            </div>
          )}
        </div>

        <nav aria-label="Main" className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
          {NAV.map((item) => (
            <NavLink key={item.href} item={item} active={pathname === item.href} collapsed={collapsed} />
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="m-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-8">
            <p className="text-sm text-muted">Demo mode. All data is sample data.</p>
            <p className="hidden text-sm tabular-nums text-muted sm:block">Thu, 31 Dec 2026</p>
          </div>
          <nav aria-label="Mobile" className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">
            {NAV.filter((n) => n.ready).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${
                  pathname === item.href ? "bg-teal-soft font-medium text-teal-deep" : "text-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

function NavLink({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  const classes = `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
    active ? "bg-teal-soft font-medium text-teal-deep" : "text-ink/80"
  }`;

  if (!item.ready) {
    return (
      <span
        title="Coming in the next phase"
        aria-disabled="true"
        className={`${classes} cursor-not-allowed opacity-45`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </span>
    );
  }

  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className={`${classes} hover:bg-paper`}>
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

