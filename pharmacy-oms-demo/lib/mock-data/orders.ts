import type { Order, OrderItem, OrderStatus, PaymentStatus } from "@/types";
import { MEDICINES } from "@/lib/mock-data/medicines";
import { deliveryChargeFor } from "@/lib/mock-data/delivery";

// Fictional customers. Phone numbers and addresses are sample data.
const CUSTOMERS = [
  { name: "Nimali Perera", phone: "+94 77 123 4567", district: "Colombo", address: "No. 42, Galle Road, Dehiwala" },
  { name: "Kasun Fernando", phone: "+94 71 555 0198", district: "Gampaha", address: "18/3 Kandy Road, Negombo" },
  { name: "Ishara Silva", phone: "+94 76 880 2214", district: "Kandy", address: "27 Peradeniya Road, Kandy" },
  { name: "Ruwan Jayasinghe", phone: "+94 70 441 7720", district: "Galle", address: "77 Wakwella Road, Galle" },
  { name: "Dilani Wickramasinghe", phone: "+94 77 902 3368", district: "Colombo", address: "5A Rosmead Place, Colombo 07" },
  { name: "Tharindu Bandara", phone: "+94 72 118 6640", district: "Kalutara", address: "Ratnapura Road, Panadura" },
  { name: "Sachini Rathnayake", phone: "+94 75 663 0092", district: "Colombo", address: "101 Kottawa Road, Maharagama" },
  { name: "Chamara Gunasekara", phone: "+94 78 230 5517", district: "Gampaha", address: "34 Main Street, Ja-Ela" },
  { name: "Hiruni De Silva", phone: "+94 71 774 9031", district: "Kandy", address: "9 Kandy Road, Katugastota" },
  { name: "Mohamed Rizwan", phone: "+94 77 340 8826", district: "Colombo", address: "22 Dam Street, Pettah" },
  { name: "Anusha Pathirana", phone: "+94 76 512 9908", district: "Galle", address: "12 Lighthouse Street, Galle Fort" },
  { name: "Pradeep Kumara", phone: "+94 70 906 1145", district: "Kalutara", address: "63 Beach Road, Beruwala" },
  { name: "Methmi Dissanayake", phone: "+94 74 288 7713", district: "Gampaha", address: "Lewis Place, Gampaha" },
  { name: "Suresh Thangarajah", phone: "+94 77 419 6602", district: "Colombo", address: "14 Station Road, Wellawatta" },
  { name: "Yasodha Herath", phone: "+94 71 630 4478", district: "Kandy", address: "3 Temple Road, Gampola" },
];

const FLOW: OrderStatus[] = [
  "New",
  "Pending Verification",
  "Confirmed",
  "Awaiting Payment",
  "Packing",
  "Ready for Dispatch",
  "Dispatched",
  "Delivered",
];

// Spreads the demo across every status, with Delivered weighted higher.
const CYCLE: OrderStatus[] = [
  "New", "Pending Verification", "Confirmed", "Awaiting Payment", "Packing",
  "Ready for Dispatch", "Dispatched", "Delivered", "Delivered", "Cancelled",
];

const DAY = 864e5;
const REF = Date.UTC(2026, 11, 31);

function paymentFor(status: OrderStatus, i: number): PaymentStatus {
  if (status === "Cancelled") return "Refunded";
  if (status === "Awaiting Payment") return i % 4 === 0 ? "Failed" : "Pending";
  if (status === "New" || status === "Pending Verification") return "Pending";
  return "Paid";
}

export function buildMockOrders(): Order[] {
  return Array.from({ length: 30 }, (_, i) => {
    const customer = CUSTOMERS[i % CUSTOMERS.length];
    const status = CYCLE[i % CYCLE.length];
    const dateStr = new Date(REF - i * 2 * DAY).toISOString().slice(0, 10);

    const itemCount = 1 + (i % 3);
    const items: OrderItem[] = Array.from({ length: itemCount }, (_, k) => {
      const med = MEDICINES[(i * 3 + k * 7) % MEDICINES.length];
      return { code: med.code, name: med.name, qty: 1 + ((i + k) % 3), unitPrice: med.unitPrice };
    });

    const stages =
      status === "Cancelled" ? ["New", "Cancelled"] : FLOW.slice(0, FLOW.indexOf(status) + 1);
    const timeline = stages.map((stage, idx) => ({
      at: `${dateStr}T${String(8 + idx * 2).padStart(2, "0")}:30:00Z`,
      label: stage === "New" ? "Order received" : stage === "Cancelled" ? "Order cancelled" : `Moved to ${stage}`,
    }));

    return {
      id: `ORD-${3000 + (30 - i)}`,
      customer: customer.name,
      whatsapp: customer.phone,
      date: dateStr,
      district: customer.district,
      address: customer.address,
      items,
      deliveryCharge: deliveryChargeFor(customer.district),
      discount: i % 6 === 0 ? 100 : 0,
      status,
      payment: paymentFor(status, i),
      prescriptionCount: i % 3 === 0 ? 1 + (i % 2) : 0,
      timeline,
      notes: i % 4 === 0 ? ["Customer prefers morning delivery"] : [],
    };
  });
}
