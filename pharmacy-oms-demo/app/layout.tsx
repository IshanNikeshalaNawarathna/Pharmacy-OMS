import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { OrdersProvider } from "@/lib/store/orders-store";

export const metadata: Metadata = {
  title: "Pharmacy Order Management · Demo",
  description: "Frontend demo of a pharmacy order management system. Sample data only.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <OrdersProvider>
          <AppShell>{children}</AppShell>
        </OrdersProvider>
      </body>
    </html>
  );
}
